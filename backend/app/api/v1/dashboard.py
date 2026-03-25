"""Dashboard endpoints powering the application workspace."""

from datetime import datetime, timedelta, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import Settings, get_settings
from app.dependencies import get_current_user, get_db
from app.models.api_key import APIKey
from app.models.cache_entry import CacheEntry
from app.models.render_request import RenderRequest, RenderStatusEnum
from app.models.user import User
from app.schemas.dashboard import (
    DashboardAccountSummary,
    DashboardApiKeySummary,
    DashboardCacheRecord,
    DashboardOverviewResponse,
    DashboardRecentRender,
    DashboardUsageSummary,
)

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/overview", response_model=DashboardOverviewResponse)
async def get_dashboard_overview(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> DashboardOverviewResponse:
    period_start = datetime.now(timezone.utc) - timedelta(days=30)

    keys_result = await db.execute(
        select(APIKey)
        .where(APIKey.user_id == current_user.id)
        .order_by(APIKey.created_at.desc())
    )
    api_keys = list(keys_result.scalars().all())
    key_ids = [key.id for key in api_keys]
    key_name_by_id = {key.id: key.name for key in api_keys}

    usage = DashboardUsageSummary(
        total_requests=0,
        cache_hits=0,
        cache_misses=0,
        errors=0,
        cache_hit_rate=0.0,
        avg_render_time_ms=None,
        active_keys=sum(1 for key in api_keys if key.is_active),
    )
    recent_renders: list[DashboardRecentRender] = []

    if key_ids:
        stats_result = await db.execute(
            select(
                func.count(RenderRequest.id),
                func.sum(case((RenderRequest.status == RenderStatusEnum.hit, 1), else_=0)),
                func.sum(case((RenderRequest.status == RenderStatusEnum.miss, 1), else_=0)),
                func.sum(case((RenderRequest.status == RenderStatusEnum.error, 1), else_=0)),
                func.avg(RenderRequest.render_time_ms),
            ).where(
                RenderRequest.api_key_id.in_(key_ids),
                RenderRequest.created_at >= period_start,
            )
        )
        total, hits, misses, errors, avg_render_time_ms = stats_result.one()
        total = int(total or 0)
        hits = int(hits or 0)
        misses = int(misses or 0)
        errors = int(errors or 0)

        usage = DashboardUsageSummary(
            total_requests=total,
            cache_hits=hits,
            cache_misses=misses,
            errors=errors,
            cache_hit_rate=round((hits / total * 100) if total else 0.0, 2),
            avg_render_time_ms=round(float(avg_render_time_ms), 1) if avg_render_time_ms else None,
            active_keys=sum(1 for key in api_keys if key.is_active),
        )

        recent_result = await db.execute(
            select(RenderRequest)
            .where(RenderRequest.api_key_id.in_(key_ids))
            .order_by(RenderRequest.created_at.desc())
            .limit(8)
        )
        recent_renders = [
            DashboardRecentRender(
                id=render.id,
                url=render.url,
                status=render.status,
                cached=render.cached,
                render_time_ms=render.render_time_ms,
                created_at=render.created_at,
                key_name=key_name_by_id.get(render.api_key_id, "Unknown key"),
            )
            for render in recent_result.scalars().all()
        ]

    return DashboardOverviewResponse(
        account=DashboardAccountSummary(
            email=current_user.email,
            plan=current_user.plan,
            created_at=current_user.created_at,
        ),
        usage=usage,
        api_keys=[
            DashboardApiKeySummary(
                id=key.id,
                name=key.name,
                is_active=key.is_active,
                daily_limit=key.daily_limit,
                requests_today=key.requests_today,
                created_at=key.created_at,
            )
            for key in api_keys[:4]
        ],
        recent_renders=recent_renders,
    )


@router.get("/cache", response_model=list[DashboardCacheRecord])
async def get_cache_activity(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
    limit: Annotated[int, Query(ge=1, le=50)] = 15,
) -> list[DashboardCacheRecord]:
    keys_result = await db.execute(select(APIKey.id).where(APIKey.user_id == current_user.id))
    key_ids = [row[0] for row in keys_result.all()]
    if not key_ids:
        return []

    activity_result = await db.execute(
        select(
            RenderRequest.url,
            func.count(RenderRequest.id).label("requests"),
            func.max(RenderRequest.created_at).label("last_seen_at"),
        )
        .where(RenderRequest.api_key_id.in_(key_ids))
        .group_by(RenderRequest.url)
        .order_by(func.max(RenderRequest.created_at).desc())
        .limit(limit)
    )
    rows = list(activity_result.all())
    if not rows:
        return []

    urls = [row.url for row in rows]
    cache_result = await db.execute(select(CacheEntry).where(CacheEntry.url.in_(urls)))
    cache_by_url = {entry.url: entry for entry in cache_result.scalars().all()}

    return [
        DashboardCacheRecord(
            url=row.url,
            requests=int(row.requests or 0),
            last_seen_at=row.last_seen_at,
            cached=row.url in cache_by_url,
            ttl=cache_by_url[row.url].ttl if row.url in cache_by_url else settings.cache_ttl,
            last_rendered_at=cache_by_url[row.url].last_rendered_at if row.url in cache_by_url else None,
            size_bytes=cache_by_url[row.url].size_bytes if row.url in cache_by_url else None,
            render_time_ms=cache_by_url[row.url].render_time_ms if row.url in cache_by_url else None,
        )
        for row in rows
    ]