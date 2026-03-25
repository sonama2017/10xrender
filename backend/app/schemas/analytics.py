"""Pydantic schemas for analytics responses."""

from datetime import datetime

from pydantic import BaseModel


class RenderStats(BaseModel):
    total_requests: int
    cache_hits: int
    cache_misses: int
    errors: int
    cache_hit_rate: float          # percentage 0.0–100.0
    avg_render_time_ms: float | None


class TopURL(BaseModel):
    url: str
    request_count: int


class AnalyticsResponse(BaseModel):
    period_start: datetime
    period_end: datetime
    stats: RenderStats
    top_urls: list[TopURL]
