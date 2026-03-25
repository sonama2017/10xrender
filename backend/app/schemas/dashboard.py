"""Schemas for dashboard overview and cache activity."""

import uuid
from datetime import datetime

from pydantic import BaseModel

from app.models.render_request import RenderStatusEnum
from app.models.user import PlanEnum


class DashboardAccountSummary(BaseModel):
    email: str
    plan: PlanEnum
    created_at: datetime


class DashboardUsageSummary(BaseModel):
    total_requests: int
    cache_hits: int
    cache_misses: int
    errors: int
    cache_hit_rate: float
    avg_render_time_ms: float | None = None
    active_keys: int


class DashboardApiKeySummary(BaseModel):
    id: uuid.UUID
    name: str
    is_active: bool
    daily_limit: int
    requests_today: int
    created_at: datetime


class DashboardRecentRender(BaseModel):
    id: uuid.UUID
    url: str
    status: RenderStatusEnum
    cached: bool
    render_time_ms: int | None = None
    created_at: datetime
    key_name: str


class DashboardOverviewResponse(BaseModel):
    account: DashboardAccountSummary
    usage: DashboardUsageSummary
    api_keys: list[DashboardApiKeySummary]
    recent_renders: list[DashboardRecentRender]


class DashboardCacheRecord(BaseModel):
    url: str
    requests: int
    last_seen_at: datetime
    cached: bool
    ttl: int | None = None
    last_rendered_at: datetime | None = None
    size_bytes: int | None = None
    render_time_ms: int | None = None