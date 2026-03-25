"""Pydantic schemas for User model."""

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models.user import PlanEnum


class UserBase(BaseModel):
    """Base user schema."""
    email: EmailStr
    plan: PlanEnum = Field(default=PlanEnum.free)
    is_active: bool = True


class UserCreate(UserBase):
    """Schema for creating a new user."""
    password: str = Field(min_length=8, description="Strong password")


class UserUpdate(BaseModel):
    """Schema for updating an existing user."""
    email: Optional[EmailStr] = None
    plan: Optional[PlanEnum] = None
    is_active: Optional[bool] = None
    password: Optional[str] = Field(None, min_length=8)


class UserInDBBase(UserBase):
    """Base schema for user stored in DB."""
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserResponse(UserInDBBase):
    """Schema for returning user data (omits password)."""
    pass


class UserInDB(UserInDBBase):
    """Schema representing user in DB with hashed password."""
    hashed_password: str
