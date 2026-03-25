"""Pydantic schemas for the render API."""

from pydantic import BaseModel, HttpUrl, field_validator


class RenderRequest(BaseModel):
    url: str

    @field_validator("url")
    @classmethod
    def validate_url(cls, v: str) -> str:
        if not v.startswith(("http://", "https://")):
            raise ValueError("URL must start with http:// or https://")
        return v


class RenderResponse(BaseModel):
    url: str
    cached: bool
    render_time_ms: int | None = None
    status_code: int | None = None
    html: str


class PurgeRequest(BaseModel):
    urls: list[str]

    @field_validator("urls")
    @classmethod
    def validate_urls(cls, v: list[str]) -> list[str]:
        if not v:
            raise ValueError("At least one URL must be provided.")
        if len(v) > 100:
            raise ValueError("Maximum 100 URLs per purge request.")
        return v


class PurgeResponse(BaseModel):
    purged: int
    urls: list[str]
    message: str = "Cache purge initiated."
