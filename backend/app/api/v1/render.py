"""
Render API — the core endpoint.

GET /api/v1/render?url=<url>

Flow:
  1. Validate URL safety
  2. Check Redis cache → serve if hit
  3. Otherwise, launch Playwright render (sync or via Celery)
  4. Return rendered HTML
"""

import time
import uuid
from typing import Annotated

import redis.asyncio as aioredis
from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import Settings, get_settings
from app.dependencies import get_db, get_redis, require_api_key
from app.models.api_key import APIKey
from app.models.render_request import RenderRequest, RenderStatusEnum
from app.services.cache import CacheService
from app.services.crawler_detection import is_bot, is_safe_url
from app.services.rate_limiter import RateLimiter
from app.services.renderer import renderer
from app.services.auth import increment_usage
from app.services.aeo_converter import html_to_llm_markdown
from app.services.geo_renderer import get_geo_headers, inject_geo_script
from app.services.mobile_renderer import is_mobile_user_agent
from app.services.cdn_analytics import log_delivery
from app.models.user import User

router = APIRouter(prefix="/render", tags=["Render"])


@router.get(
    "",
    summary="Render a URL",
    response_class=Response,
    responses={
        200: {"content": {"text/html": {}}},
        400: {"description": "Invalid or unsafe URL"},
        401: {"description": "Missing or invalid API key"},
        429: {"description": "Rate limit exceeded"},
    },
)
async def render_url(
    request: Request,
    url: Annotated[str, Query(description="Fully qualified URL to render", min_length=8)],
    api_key: Annotated[APIKey, Depends(require_api_key)],
    db: Annotated[AsyncSession, Depends(get_db)],
    redis: Annotated[aioredis.Redis, Depends(get_redis)],
    settings: Annotated[Settings, Depends(get_settings)],
    format: Annotated[str, Query(description="Output format: html or markdown")] = "html",
) -> Response:
    # ── Fetch user plan for plan-aware rate limiting ──────────────────────────
    user_result = await db.execute(
        select(User).where(User.id == api_key.user_id)
    )
    user = user_result.scalar_one_or_none()
    plan_name = user.plan.value if user else "free"

    # ── Rate limit ──────────────────────────────────────────────────────────────
    limiter = RateLimiter(redis)
    allowed, remaining = await limiter.is_allowed(str(api_key.id), plan=plan_name)
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Rate limit exceeded. Please slow down.",
            headers={"X-RateLimit-Remaining": "0"},
        )

    # ── Abuse detection ─────────────────────────────────────────────────────────
    is_abuse = await limiter.check_abuse(str(api_key.id), url)
    if is_abuse:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Abuse detected: too many unique URLs in a short time.",
        )

    # ── URL safety validation ───────────────────────────────────────────────────
    safe, reason = is_safe_url(url, max_length=settings.max_url_length)
    if not safe:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=reason)

    # ── Cache check ─────────────────────────────────────────────────────────────
    cache = CacheService(redis)
    cached_html = await cache.get(url)

    if cached_html:
        # Log cache hit
        db.add(
            RenderRequest(
                api_key_id=api_key.id,
                url=url,
                status=RenderStatusEnum.hit,
                cached=True,
                user_agent=request.headers.get("user-agent"),
            )
        )
        await increment_usage(db, api_key.id)
        
        content_type = "text/html"
        body_content = cached_html
        
        # Inject dynamic geo scripting into cached content
        ip_addr = request.client.host if request.client else None
        headers_geo = get_geo_headers(ip_addr, request.headers.get("X-Prerender-Region"))
        if format.lower() == "html":
            body_content = inject_geo_script(
                body_content,
                headers_geo.get("X-Prerender-Country", "UNKNOWN"),
                headers_geo.get("X-Prerender-Region", "global")
            )
        
        if format.lower() == "markdown":
            body_content = html_to_llm_markdown(body_content)
            content_type = "text/markdown"
            
        await log_delivery(
            redis, 
            api_key.user.site.id if hasattr(api_key.user, 'site') and api_key.user.site else api_key.id, 
            url, 
            len(body_content), 
            15, 
            True
        )
            
        return Response(
            content=body_content,
            media_type=content_type,
            headers={
                "X-Prerender-Cache": "HIT",
                "X-RateLimit-Remaining": str(remaining),
                "Cache-Control": "public, max-age=3600, stale-while-revalidate=300",
                **headers_geo
            },
        )

    # ── Fresh render ────────────────────────────────────────────────────────────
    try:
        start = time.monotonic()
        result = await renderer.render(url)
        render_time_ms = int((time.monotonic() - start) * 1000)
    except TimeoutError as exc:
        db.add(
            RenderRequest(
                api_key_id=api_key.id,
                url=url,
                status=RenderStatusEnum.error,
                user_agent=request.headers.get("user-agent"),
            )
        )
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        db.add(
            RenderRequest(
                api_key_id=api_key.id,
                url=url,
                status=RenderStatusEnum.error,
                user_agent=request.headers.get("user-agent"),
            )
        )
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Render failed: {exc}",
        ) from exc

    html = result.html

    # Store in cache
    await cache.set(url, html)

    # Log miss
    db.add(
        RenderRequest(
            api_key_id=api_key.id,
            url=url,
            status=RenderStatusEnum.miss,
            render_time_ms=result.render_time_ms,
            cached=False,
            user_agent=request.headers.get("user-agent"),
        )
    )
    await increment_usage(db, api_key.id)

    response_headers = {
        "X-Prerender-Cache": "MISS",
        "X-Render-Time-Ms": str(result.render_time_ms),
        "X-RateLimit-Remaining": str(remaining),
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=300",
    }

    if hasattr(result, 'headers') and result.headers:
        for k, v in result.headers.items():
            response_headers[k] = v

    content_type = "text/html"
    body_content = html
    
    # ── 10x Feature Geo Scripting ──
    ip_addr = request.client.host if request.client else None
    headers_geo = get_geo_headers(ip_addr, request.headers.get("X-Prerender-Region"))
    if format.lower() == "html":
        body_content = inject_geo_script(
            body_content,
            headers_geo.get("X-Prerender-Country", "UNKNOWN"),
            headers_geo.get("X-Prerender-Region", "global")
        )
        for k, v in headers_geo.items():
            response_headers[k] = v
            
    if format.lower() == "markdown":
        body_content = html_to_llm_markdown(html)
        content_type = "text/markdown"

    await log_delivery(
        redis, 
        api_key.user.site.id if hasattr(api_key.user, 'site') and api_key.user.site else api_key.id, 
        url, 
        len(body_content), 
        result.render_time_ms, 
        False
    )

    return Response(
        content=body_content,
        status_code=result.status_code,
        media_type=content_type,
        headers=response_headers,
    )
