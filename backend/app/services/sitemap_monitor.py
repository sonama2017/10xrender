"""Sitemap monitor service — parse XML sitemaps, track URLs, detect changes."""

import uuid
from datetime import datetime, timezone

import httpx
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.sitemap import Sitemap, SitemapUrl


async def create_sitemap(
    db: AsyncSession, user_id: uuid.UUID, site_id: uuid.UUID,
    url: str, reload_interval: str = "weekly",
) -> Sitemap:
    sitemap = Sitemap(
        user_id=user_id, site_id=site_id,
        url=url, reload_interval=reload_interval,
        status="pending",
    )
    db.add(sitemap)
    await db.flush()
    return sitemap


async def list_sitemaps(db: AsyncSession, user_id: uuid.UUID) -> list[Sitemap]:
    result = await db.execute(
        select(Sitemap).where(Sitemap.user_id == user_id).order_by(Sitemap.created_at.desc())
    )
    return list(result.scalars().all())


async def get_sitemap(db: AsyncSession, sitemap_id: uuid.UUID, user_id: uuid.UUID) -> Sitemap | None:
    result = await db.execute(
        select(Sitemap).where(Sitemap.id == sitemap_id, Sitemap.user_id == user_id)
    )
    return result.scalar_one_or_none()


async def refresh_sitemap(db: AsyncSession, sitemap: Sitemap) -> dict:
    """Fetch and parse an XML sitemap, updating stored URLs."""
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.get(sitemap.url, follow_redirects=True)
            resp.raise_for_status()

        # Simple XML parsing for <loc> tags
        content = resp.text
        urls_found = []
        import re
        for match in re.finditer(r"<loc>\s*(.*?)\s*</loc>", content):
            urls_found.append(match.group(1))

        # Clear old URLs and insert new ones
        from sqlalchemy import delete
        await db.execute(delete(SitemapUrl).where(SitemapUrl.sitemap_id == sitemap.id))

        for loc in urls_found:
            url_entry = SitemapUrl(sitemap_id=sitemap.id, loc=loc)
            db.add(url_entry)

        sitemap.total_urls = len(urls_found)
        sitemap.last_checked_at = datetime.now(timezone.utc)
        sitemap.status = "active"
        await db.flush()

        return {"total_urls": len(urls_found), "status": "active"}

    except Exception as e:
        sitemap.status = "error"
        sitemap.last_checked_at = datetime.now(timezone.utc)
        await db.flush()
        return {"total_urls": 0, "status": "error", "error": str(e)}


async def get_sitemap_urls(
    db: AsyncSession, sitemap_id: uuid.UUID,
    skip: int = 0, limit: int = 100,
) -> list[SitemapUrl]:
    result = await db.execute(
        select(SitemapUrl)
        .where(SitemapUrl.sitemap_id == sitemap_id)
        .offset(skip).limit(limit)
        .order_by(SitemapUrl.created_at.desc())
    )
    return list(result.scalars().all())


async def delete_sitemap(db: AsyncSession, sitemap: Sitemap) -> None:
    await db.delete(sitemap)
    await db.flush()
