"""Admin dashboard endpoints (Component 11)."""

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.api_key import APIKey
from app.models.render_request import RenderRequest
from app.models.site import Site
from app.schemas.admin import AdminPlatformStats, AdminUserResponse

router = APIRouter(prefix="/admin", tags=["Admin"])


async def require_admin(
    current_user: Annotated[User, Depends(get_current_user)],
) -> User:
    """Dependency that ensures the current user is an admin."""
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required",
        )
    return current_user


@router.get(
    "/users",
    response_model=list[AdminUserResponse],
    summary="List all platform users",
)
async def list_all_users(
    admin: Annotated[User, Depends(require_admin)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> list[User]:
    result = await db.execute(select(User).order_by(User.created_at.desc()))
    return list(result.scalars().all())


@router.get(
    "/stats",
    response_model=AdminPlatformStats,
    summary="Platform-wide statistics",
)
async def get_platform_stats(
    admin: Annotated[User, Depends(require_admin)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> AdminPlatformStats:
    total_users = (await db.execute(select(func.count(User.id)))).scalar() or 0
    active_users = (
        await db.execute(select(func.count(User.id)).where(User.is_active.is_(True)))
    ).scalar() or 0
    total_renders = (
        await db.execute(
            select(func.coalesce(func.sum(APIKey.requests_today), 0))
        )
    ).scalar() or 0
    total_keys = (await db.execute(select(func.count(APIKey.id)))).scalar() or 0
    total_sites = (await db.execute(select(func.count(Site.id)))).scalar() or 0

    return AdminPlatformStats(
        total_users=total_users,
        active_users=active_users,
        total_renders_today=total_renders,
        total_api_keys=total_keys,
        total_sites=total_sites,
    )


@router.post(
    "/users/{user_id}/suspend",
    summary="Suspend a user account",
    status_code=status.HTTP_200_OK,
)
async def suspend_user(
    user_id: uuid.UUID,
    admin: Annotated[User, Depends(require_admin)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict:
    result = await db.execute(select(User).where(User.id == user_id))
    target = result.scalar_one_or_none()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    target.is_active = False
    await db.commit()
    return {"detail": f"User {user_id} suspended"}


@router.post(
    "/users/{user_id}/reset-keys",
    summary="Reset all API keys for a user",
    status_code=status.HTTP_200_OK,
)
async def reset_user_keys(
    user_id: uuid.UUID,
    admin: Annotated[User, Depends(require_admin)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict:
    await db.execute(
        update(APIKey)
        .where(APIKey.user_id == user_id)
        .values(is_active=False)
    )
    await db.commit()
    return {"detail": f"All API keys for user {user_id} have been deactivated"}
