"""
Screenshot service — thin wrapper around RendererService.screenshot().
Separated so the API route can be tested independently.
"""

from app.services.renderer import renderer


async def capture_screenshot(url: str, full_page: bool = True) -> bytes:
    """
    Capture a PNG screenshot of the given URL.

    Args:
        url: fully qualified URL to screenshot
        full_page: if True, capture the full scrollable page

    Returns:
        PNG image bytes
    """
    return await renderer.screenshot(url=url, full_page=full_page)
