"""
Usage analytics endpoint.

GET /api/v1/analytics?days=7
Returns render stats and top URLs for the requesting API key's user account.
"""

from datetime import datetime, timedelta, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.api_key import APIKey
from app.models.render_request import RenderRequest, RenderStatusEnum
from app.schemas.analytics import AnalyticsResponse, RenderStats, TopURL

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get(
    "",
    response_model=AnalyticsResponse,
    summary="Get usage analytics",
)
async def get_analytics(
    days: Annotated[int, Query(ge=1, le=90, description="Number of days to look back")] = 7,
    current_user: Annotated[User, Depends(get_current_user)] = None,
    db: Annotated[AsyncSession, Depends(get_db)] = None,
) -> AnalyticsResponse:
    now = datetime.now(timezone.utc)
    period_start = now - timedelta(days=days)

    # ── Get all API key IDs for this user ───────────────────────────────────────
    keys_result = await db.execute(
        select(APIKey.id).where(APIKey.user_id == current_user.id)
    )
    key_ids = [row[0] for row in keys_result.all()]

    if not key_ids:
        return AnalyticsResponse(
            period_start=period_start,
            period_end=now,
            stats=RenderStats(
                total_requests=0, cache_hits=0, cache_misses=0,
                errors=0, cache_hit_rate=0.0, avg_render_time_ms=None,
            ),
            top_urls=[],
        )

    # ── Aggregate counts by status ──────────────────────────────────────────────
    counts_result = await db.execute(
        select(
            RenderRequest.status,
            func.count(RenderRequest.id).label("cnt"),
            func.avg(RenderRequest.render_time_ms).label("avg_ms"),
        )
        .where(
            RenderRequest.api_key_id.in_(key_ids),
            RenderRequest.created_at >= period_start,
        )
        .group_by(RenderRequest.status)
    )
    rows = counts_result.all()

    hits = misses = errors = 0
    avg_render: float | None = None
    total_ms_sum = 0.0
    total_ms_count = 0

    for row in rows:
        s, cnt, avg_ms = row.status, row.cnt, row.avg_ms
        if s == RenderStatusEnum.hit:
            hits = cnt
        elif s == RenderStatusEnum.miss:
            misses = cnt
            if avg_ms:
                total_ms_sum += float(avg_ms) * cnt
                total_ms_count += cnt
        elif s == RenderStatusEnum.error:
            errors = cnt

    total = hits + misses + errors
    hit_rate = (hits / total * 100) if total else 0.0
    avg_render = (total_ms_sum / total_ms_count) if total_ms_count else None

    # ── Top 10 URLs ─────────────────────────────────────────────────────────────
    top_result = await db.execute(
        select(
            RenderRequest.url,
            func.count(RenderRequest.id).label("cnt"),
        )
        .where(
            RenderRequest.api_key_id.in_(key_ids),
            RenderRequest.created_at >= period_start,
        )
        .group_by(RenderRequest.url)
        .order_by(func.count(RenderRequest.id).desc())
        .limit(10)
    )

    top_urls = [TopURL(url=row.url, request_count=row.cnt) for row in top_result.all()]

    return AnalyticsResponse(
        period_start=period_start,
        period_end=now,
        stats=RenderStats(
            total_requests=total,
            cache_hits=hits,
            cache_misses=misses,
            errors=errors,
            cache_hit_rate=round(hit_rate, 2),
            avg_render_time_ms=round(avg_render, 1) if avg_render else None,
        ),
        top_urls=top_urls,
    )
