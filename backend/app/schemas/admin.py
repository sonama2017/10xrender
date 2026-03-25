"""Schemas for admin dashboard."""

import uuid
from datetime import datetime

from pydantic import BaseModel


class AdminUserResponse(BaseModel):
    id: uuid.UUID
    email: str
    plan: str
    is_active: bool
    is_admin: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class AdminPlatformStats(BaseModel):
    total_users: int
    active_users: int
    total_renders_today: int
    total_api_keys: int
    total_sites: int
