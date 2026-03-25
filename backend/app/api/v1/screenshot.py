"""
Screenshot API.

GET /api/v1/screenshot?url=<url>&full_page=true
Returns a PNG image of the rendered page.
"""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status

from app.config import Settings, get_settings
from app.dependencies import require_api_key
from app.models.api_key import APIKey
from app.services.crawler_detection import is_safe_url
from app.services.screenshot import capture_screenshot

router = APIRouter(prefix="/screenshot", tags=["Screenshot"])


@router.get(
    "",
    summary="Capture a screenshot",
    response_class=Response,
    responses={200: {"content": {"image/png": {}}}},
)
async def screenshot(
    url: Annotated[str, Query(description="URL to screenshot")],
    full_page: Annotated[bool, Query(description="Capture full scrollable page")] = True,
    api_key: Annotated[APIKey, Depends(require_api_key)] = None,
    settings: Annotated[Settings, Depends(get_settings)] = None,
) -> Response:
    safe, reason = is_safe_url(url, max_length=settings.max_url_length)
    if not safe:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=reason)

    try:
        png_bytes = await capture_screenshot(url=url, full_page=full_page)
    except TimeoutError as exc:
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Screenshot failed: {exc}",
        ) from exc

    return Response(
        content=png_bytes,
        media_type="image/png",
        headers={"Content-Disposition": f'inline; filename="screenshot.png"'},
    )
