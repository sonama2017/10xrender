"""
Celery cache purge task.
Removes one or many URLs from Redis and updates PostgreSQL.
"""

import asyncio
from typing import Sequence

from celery.utils.log import get_task_logger

from app.workers.celery_app import celery_app

logger = get_task_logger(__name__)


@celery_app.task(
    name="app.workers.purge_task.purge_urls",
    max_retries=2,
    default_retry_delay=3,
)
def purge_urls(urls: Sequence[str]) -> dict:
    """
    Invalidate Redis cache entries for the given list of URLs
    and remove their CacheEntry records from PostgreSQL.
    """

    async def _run() -> dict:
        import redis as sync_redis
        from sqlalchemy import delete

        from app.config import get_settings
        from app.database.connection import AsyncSessionLocal
        from app.models.cache_entry import CacheEntry
        from app.services.cache import CacheService

        settings = get_settings()
        r = sync_redis.from_url(settings.redis_url, decode_responses=True)

        deleted_count = 0
        for url in urls:
            cache_key = f"render:{CacheService.url_hash(url)}"
            deleted_count += r.delete(cache_key)
        r.close()

        async with AsyncSessionLocal() as db:
            hashes = [CacheService.url_hash(u) for u in urls]
            await db.execute(
                delete(CacheEntry).where(CacheEntry.url_hash.in_(hashes))
            )
            await db.commit()

        logger.info("Purged %d/%d URLs from cache", deleted_count, len(urls))
        return {"status": "ok", "purged": deleted_count, "urls": list(urls)}

    return asyncio.run(_run())
