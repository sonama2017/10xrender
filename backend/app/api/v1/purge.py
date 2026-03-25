"""
Cache purge API.

POST /api/v1/purge   — purge one or many URLs from Redis + PostgreSQL.
"""

from typing import Annotated

import redis.asyncio as aioredis
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db, get_redis, require_api_key
from app.models.api_key import APIKey
from app.schemas.render import PurgeRequest, PurgeResponse
from app.services.cache import CacheService
from app.workers.purge_task import purge_urls as celery_purge

router = APIRouter(prefix="/purge", tags=["Cache Purge"])


@router.post(
    "",
    response_model=PurgeResponse,
    summary="Purge cached URLs",
)
async def purge_cache(
    body: PurgeRequest,
    api_key: Annotated[APIKey, Depends(require_api_key)],
    redis: Annotated[aioredis.Redis, Depends(get_redis)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> PurgeResponse:
    """
    Immediately purge the specified URLs from Redis cache.
    A Celery task is dispatched to also clean up PostgreSQL metadata.
    """
    cache = CacheService(redis)
    deleted = await cache.delete_many(body.urls)

    # Dispatch Celery task for PostgreSQL cleanup (fire and forget)
    celery_purge.delay(body.urls)

    return PurgeResponse(
        purged=deleted,
        urls=body.urls,
        message=f"Purged {deleted} of {len(body.urls)} URLs from cache.",
    )
