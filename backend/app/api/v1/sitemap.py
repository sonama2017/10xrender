"""Sitemap monitoring API routes."""

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db, get_current_user
from app.models.user import User
from app.services import sitemap_monitor as svc

router = APIRouter(prefix="/sitemaps", tags=["Sitemaps"])


class SitemapCreate(BaseModel):
    site_id: uuid.UUID
    url: str
    reload_interval: str = "weekly"


class SitemapOut(BaseModel):
    id: uuid.UUID
    site_id: uuid.UUID
    url: str
    total_urls: int
    reload_interval: str
    status: str
    last_checked_at: str | None = None
    created_at: str

    model_config = {"from_attributes": True}


class SitemapUrlOut(BaseModel):
    id: uuid.UUID
    loc: str
    lastmod: str | None = None
    status_code: int | None = None

    model_config = {"from_attributes": True}


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_sitemap(
    body: SitemapCreate,
    user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db),
):
    sm = await svc.create_sitemap(
        db, user_id=user.id, site_id=body.site_id,
        url=body.url, reload_interval=body.reload_interval,
    )
    return {
        "id": str(sm.id), "site_id": str(sm.site_id),
        "url": sm.url, "total_urls": sm.total_urls,
        "reload_interval": sm.reload_interval, "status": sm.status,
        "created_at": str(sm.created_at),
    }


@router.get("")
async def list_sitemaps(
    user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db),
):
    sitemaps = await svc.list_sitemaps(db, user_id=user.id)
    return [
        {
            "id": str(s.id), "site_id": str(s.site_id),
            "url": s.url, "total_urls": s.total_urls,
            "reload_interval": s.reload_interval, "status": s.status,
            "last_checked_at": str(s.last_checked_at) if s.last_checked_at else None,
            "created_at": str(s.created_at),
        }
        for s in sitemaps
    ]


@router.get("/{sitemap_id}/urls")
async def get_sitemap_urls(
    sitemap_id: uuid.UUID,
    user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db),
    skip: int = 0, limit: int = 100,
):
    sm = await svc.get_sitemap(db, sitemap_id, user.id)
    if not sm:
        raise HTTPException(status_code=404, detail="Sitemap not found")
    urls = await svc.get_sitemap_urls(db, sitemap_id, skip, limit)
    return [
        {"id": str(u.id), "loc": u.loc, "lastmod": u.lastmod, "status_code": u.status_code}
        for u in urls
    ]


@router.post("/{sitemap_id}/refresh")
async def refresh_sitemap(
    sitemap_id: uuid.UUID,
    user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db),
):
    sm = await svc.get_sitemap(db, sitemap_id, user.id)
    if not sm:
        raise HTTPException(status_code=404, detail="Sitemap not found")
    result = await svc.refresh_sitemap(db, sm)
    return result


@router.delete("/{sitemap_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_sitemap(
    sitemap_id: uuid.UUID,
    user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db),
):
    sm = await svc.get_sitemap(db, sitemap_id, user.id)
    if not sm:
        raise HTTPException(status_code=404, detail="Sitemap not found")
    await svc.delete_sitemap(db, sm)
