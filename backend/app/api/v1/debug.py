"""Render debugging tool (Component 10).

POST /api/v1/debug/render — render a URL and return HTML + metadata + optional screenshot.
"""

import base64
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status

from app.dependencies import get_current_user
from app.models.user import User
from app.schemas.debug import DebugRenderRequest, DebugRenderResponse
from app.services.renderer import renderer
from app.services.aeo_converter import html_to_llm_markdown

router = APIRouter(prefix="/debug", tags=["Debug"])


@router.post(
    "/render",
    response_model=DebugRenderResponse,
    summary="Debug-render a URL",
)
async def debug_render(
    body: DebugRenderRequest,
    current_user: Annotated[User, Depends(get_current_user)],
) -> DebugRenderResponse:
    """Render a URL and return rich diagnostics for debugging."""
    try:
        result = await renderer.render(body.url)
    except TimeoutError as exc:
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Render failed: {exc}",
        ) from exc

    # Optional screenshot
    screenshot_b64: str | None = None
    try:
        png_bytes = await renderer.screenshot(body.url, full_page=False)
        screenshot_b64 = base64.b64encode(png_bytes).decode("ascii")
    except Exception:
        pass  # screenshot is best-effort

    # Extract meta tags from rendered HTML
    meta_tags: dict[str, str] = {}
    html_lower = result.html.lower()
    for tag_name in ["prerender-status-code", "prerender-header", "description", "og:title", "og:image"]:
        start = html_lower.find(f'name="{tag_name}"')
        if start == -1:
            start = html_lower.find(f"property=\"{tag_name}\"")
        if start != -1:
            content_start = html_lower.find('content="', start) + len('content="')
            content_end = html_lower.find('"', content_start)
            if content_start > 0 and content_end > content_start:
                meta_tags[tag_name] = result.html[content_start:content_end]

    return DebugRenderResponse(
        url=body.url,
        final_url=result.final_url,
        status_code=result.status_code,
        render_time_ms=result.render_time_ms,
        html_length=len(result.html),
        html_preview=result.html[:2000],
        screenshot_base64=screenshot_b64,
        llm_markdown=html_to_llm_markdown(result.html),
        meta_tags=meta_tags,
    )
