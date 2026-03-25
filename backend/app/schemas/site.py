"""Schemas for site management."""

import uuid
from datetime import datetime

from pydantic import BaseModel


class SiteCreate(BaseModel):
    domain: str
    cache_ttl: int = 3600
    sitemap_url: str | None = None


class SiteUpdate(BaseModel):
    cache_ttl: int | None = None
    sitemap_url: str | None = None


class SiteResponse(BaseModel):
    id: uuid.UUID
    domain: str
    cache_ttl: int
    is_verified: bool
    sitemap_url: str | None
    last_synced_at: datetime | None
    created_at: datetime

    model_config = {"from_attributes": True}
