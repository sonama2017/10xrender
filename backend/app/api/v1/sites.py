"""Site management endpoints (Component 9)."""

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.site import Site
from app.schemas.site import SiteCreate, SiteResponse, SiteUpdate

router = APIRouter(prefix="/sites", tags=["Sites"])


@router.post(
    "",
    response_model=SiteResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a website domain",
)
async def create_site(
    body: SiteCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> SiteResponse:
    site = Site(
        user_id=current_user.id,
        domain=body.domain.strip().lower(),
        cache_ttl=body.cache_ttl,
        sitemap_url=body.sitemap_url,
    )
    db.add(site)
    await db.flush()
    await db.refresh(site)
    await db.commit()
    return site


@router.get("", response_model=list[SiteResponse], summary="List registered sites")
async def list_sites(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> list[Site]:
    result = await db.execute(
        select(Site)
        .where(Site.user_id == current_user.id)
        .order_by(Site.created_at.desc())
    )
    return list(result.scalars().all())


@router.patch(
    "/{site_id}",
    response_model=SiteResponse,
    summary="Update site settings",
)
async def update_site(
    site_id: uuid.UUID,
    body: SiteUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Site:
    result = await db.execute(
        select(Site).where(Site.id == site_id, Site.user_id == current_user.id)
    )
    site = result.scalar_one_or_none()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")

    if body.cache_ttl is not None:
        site.cache_ttl = body.cache_ttl
    if body.sitemap_url is not None:
        site.sitemap_url = body.sitemap_url

    await db.flush()
    await db.refresh(site)
    await db.commit()
    return site


@router.delete("/{site_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Remove a site")
async def delete_site(
    site_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    result = await db.execute(
        select(Site).where(Site.id == site_id, Site.user_id == current_user.id)
    )
    site = result.scalar_one_or_none()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    await db.delete(site)
    await db.commit()
