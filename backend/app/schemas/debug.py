"""Schemas for render debugging tool."""

from pydantic import BaseModel


class DebugRenderRequest(BaseModel):
    url: str


class DebugRenderResponse(BaseModel):
    url: str
    final_url: str
    status_code: int
    render_time_ms: int
    html_length: int
    html_preview: str
    screenshot_base64: str | None = None
    llm_markdown: str | None = None
    meta_tags: dict[str, str] = {}
