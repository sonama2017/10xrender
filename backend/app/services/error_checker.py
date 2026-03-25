"""Error checker service — scan sites for 404s and problematic pages."""

import uuid
from datetime import datetime, timezone

import httpx
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.error_page import ErrorPage


async def create_error(
    db: AsyncSession, user_id: uuid.UUID, site_id: uuid.UUID,
    url: str, status_code: int, error_type: str,
    source_url: str | None = None,
) -> ErrorPage:
    error = ErrorPage(
        user_id=user_id, site_id=site_id,
        url=url, status_code=status_code,
        error_type=error_type, source_url=source_url,
    )
    db.add(error)
    await db.flush()
    return error


async def list_errors(
    db: AsyncSession, user_id: uuid.UUID,
    site_id: uuid.UUID | None = None,
    status_code: int | None = None,
    skip: int = 0, limit: int = 50,
) -> list[ErrorPage]:
    query = select(ErrorPage).where(ErrorPage.user_id == user_id)
    if site_id:
        query = query.where(ErrorPage.site_id == site_id)
    if status_code:
        query = query.where(ErrorPage.status_code == status_code)
    query = query.order_by(ErrorPage.created_at.desc()).offset(skip).limit(limit)
    result = await db.execute(query)
    return list(result.scalars().all())


async def get_error_stats(db: AsyncSession, user_id: uuid.UUID) -> dict:
    """Get error statistics for a user."""
    total = await db.execute(
        select(func.count(ErrorPage.id)).where(ErrorPage.user_id == user_id)
    )
    by_status = await db.execute(
        select(ErrorPage.status_code, func.count(ErrorPage.id))
        .where(ErrorPage.user_id == user_id)
        .group_by(ErrorPage.status_code)
    )
    return {
        "total_errors": total.scalar() or 0,
        "by_status_code": {str(code): count for code, count in by_status.all()},
    }


async def scan_url(url: str) -> dict:
    """Check a single URL for errors."""
    try:
        async with httpx.AsyncClient(timeout=15, follow_redirects=True) as client:
            resp = await client.head(url)
            return {
                "url": url,
                "status_code": resp.status_code,
                "is_error": resp.status_code >= 400,
                "error_type": _classify_error(resp.status_code) if resp.status_code >= 400 else None,
            }
    except httpx.TimeoutException:
        return {"url": url, "status_code": 0, "is_error": True, "error_type": "timeout"}
    except Exception as e:
        return {"url": url, "status_code": 0, "is_error": True, "error_type": "connection_error"}


async def resolve_error(db: AsyncSession, error_id: uuid.UUID, user_id: uuid.UUID) -> ErrorPage | None:
    result = await db.execute(
        select(ErrorPage).where(ErrorPage.id == error_id, ErrorPage.user_id == user_id)
    )
    error = result.scalar_one_or_none()
    if error:
        error.resolved = True
        await db.flush()
    return error


def _classify_error(status_code: int) -> str:
    if status_code == 404:
        return "not_found"
    elif status_code == 403:
        return "forbidden"
    elif status_code == 500:
        return "server_error"
    elif status_code == 502:
        return "bad_gateway"
    elif status_code == 503:
        return "service_unavailable"
    elif status_code >= 400:
        return "client_error"
    return "unknown"
