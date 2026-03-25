"""Pydantic schemas for API key management."""

import uuid
from datetime import datetime

from pydantic import BaseModel, Field


class APIKeyCreate(BaseModel):
    name: str = Field(default="Default", max_length=128)
    daily_limit: int = Field(default=1000, ge=1, le=10_000_000)


class APIKeyResponse(BaseModel):
    id: uuid.UUID
    name: str
    is_active: bool
    daily_limit: int
    requests_today: int
    created_at: datetime

    model_config = {"from_attributes": True}


class APIKeyCreatedResponse(APIKeyResponse):
    """Returned only on creation — includes the raw key (shown once)."""
    raw_key: str = Field(description="Store this securely — it will NOT be shown again.")
