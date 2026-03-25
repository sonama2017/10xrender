"""
API key management endpoints.

POST   /api/v1/keys         — create a new key
GET    /api/v1/keys         — list all keys for the current user
DELETE /api/v1/keys/{key_id} — revoke a key
"""

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.api_key import APIKey
from app.schemas.api_key import APIKeyCreate, APIKeyCreatedResponse, APIKeyResponse
from app.services.auth import create_api_key

router = APIRouter(prefix="/keys", tags=["API Keys"])


@router.post(
    "",
    response_model=APIKeyCreatedResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new API key",
)
async def create_key(
    body: APIKeyCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> APIKeyCreatedResponse:
    """
    Create a new API key under the same user account.
    The raw key value is returned ONCE — store it securely.
    """
    api_key_obj, raw_key = await create_api_key(
        db,
        user_id=current_user.id,
        name=body.name,
        daily_limit=body.daily_limit,
    )
    return APIKeyCreatedResponse(
        id=api_key_obj.id,
        name=api_key_obj.name,
        is_active=api_key_obj.is_active,
        daily_limit=api_key_obj.daily_limit,
        requests_today=api_key_obj.requests_today,
        created_at=api_key_obj.created_at,
        raw_key=raw_key,
    )


@router.get(
    "",
    response_model=list[APIKeyResponse],
    summary="List all API keys",
)
async def list_keys(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> list[APIKey]:
    result = await db.execute(
        select(APIKey)
        .where(APIKey.user_id == current_user.id)
        .order_by(APIKey.created_at.desc())
    )
    return list(result.scalars().all())


@router.delete(
    "/{key_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Revoke an API key",
)
async def delete_key(
    key_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    result = await db.execute(
        select(APIKey).where(
            APIKey.id == key_id,
            APIKey.user_id == current_user.id,
        )
    )
    key = result.scalar_one_or_none()
    if not key:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API key not found.",
        )
    key.is_active = False   # soft-delete (deactivate, not destroy)
    await db.flush()


@router.post(
    "/{key_id}/rotate",
    response_model=APIKeyCreatedResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Rotate an API key",
)
async def rotate_key(
    key_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> APIKeyCreatedResponse:
    """Deactivate the specified key and create a replacement with the same settings."""
    result = await db.execute(
        select(APIKey).where(
            APIKey.id == key_id,
            APIKey.user_id == current_user.id,
            APIKey.is_active.is_(True),
        )
    )
    old_key = result.scalar_one_or_none()
    if not old_key:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active API key not found.",
        )

    # Deactivate old key
    old_key.is_active = False

    # Create replacement
    new_key_obj, raw_key = await create_api_key(
        db,
        user_id=current_user.id,
        name=f"{old_key.name} (rotated)",
        daily_limit=old_key.daily_limit,
    )

    return APIKeyCreatedResponse(
        id=new_key_obj.id,
        name=new_key_obj.name,
        is_active=new_key_obj.is_active,
        daily_limit=new_key_obj.daily_limit,
        requests_today=new_key_obj.requests_today,
        created_at=new_key_obj.created_at,
        raw_key=raw_key,
    )
