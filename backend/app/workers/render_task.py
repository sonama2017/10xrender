"""
Celery render task.

Runs Playwright rendering asynchronously and stores results in Redis + PostgreSQL.
Uses asyncio.run() since Celery tasks run in a sync context.
"""

import asyncio
import uuid
from datetime import datetime, timezone

import redis as sync_redis
from celery import shared_task
from celery.utils.log import get_task_logger
from sqlalchemy import select

from app.config import get_settings
from app.models.cache_entry import CacheEntry
from app.models.render_request import RenderRequest, RenderStatusEnum
from app.services.cache import CacheService
from app.services.renderer import RendererService
from app.workers.celery_app import celery_app  # noqa: F401 — registers beat schedule

logger = get_task_logger(__name__)
settings = get_settings()


def _sync_redis() -> sync_redis.Redis:
    """Return a synchronous Redis client (used inside sync Celery tasks)."""
    return sync_redis.from_url(settings.redis_url, decode_responses=True)


@celery_app.task(
    bind=True,
    name="app.workers.render_task.render_url",
    max_retries=3,
    default_retry_delay=5,
    soft_time_limit=60,
    time_limit=120,
)
def render_url(
    self,
    url: str,
    api_key_id: str,
    ttl: int | None = None,
) -> dict:
    """
    Playwright rendering task.

    1. Renders the URL using a temporary RendererService instance.
    2. Caches HTML in Redis.
    3. Writes metadata to PostgreSQL.

    Returns a dict with status, render_time_ms, size_bytes.
    """

    async def _run() -> dict:
        # ── Render ─────────────────────────────────────────────────────────────
        svc = RendererService()
        await svc.startup()
        try:
            result = await svc.render(url)
        except Exception as exc:
            await svc.shutdown()
            raise exc
        await svc.shutdown()

        html = result.html
        render_time_ms = result.render_time_ms
        size_bytes = len(html.encode("utf-8"))
        effective_ttl = ttl if ttl is not None else settings.cache_ttl

        # ── Cache in Redis ──────────────────────────────────────────────────────
        r = _sync_redis()
        cache_key = f"render:{CacheService.url_hash(url)}"
        r.setex(cache_key, effective_ttl, html)
        r.close()

        # ── Persist metadata to PostgreSQL ─────────────────────────────────────
        from app.database.connection import AsyncSessionLocal

        async with AsyncSessionLocal() as db:
            url_hash = CacheService.url_hash(url)

            # Upsert CacheEntry
            existing = await db.execute(
                select(CacheEntry).where(CacheEntry.url_hash == url_hash)
            )
            entry = existing.scalar_one_or_none()
            if entry:
                entry.last_rendered_at = datetime.now(timezone.utc)
                entry.ttl = effective_ttl
                entry.size_bytes = size_bytes
                entry.render_time_ms = render_time_ms
            else:
                db.add(
                    CacheEntry(
                        url_hash=url_hash,
                        url=url,
                        ttl=effective_ttl,
                        size_bytes=size_bytes,
                        render_time_ms=render_time_ms,
                    )
                )

            # Log RenderRequest
            db.add(
                RenderRequest(
                    api_key_id=uuid.UUID(api_key_id),
                    url=url,
                    status=RenderStatusEnum.miss,
                    render_time_ms=render_time_ms,
                    cached=False,
                )
            )
            await db.commit()

        logger.info("Rendered %s in %dms (%d bytes)", url, render_time_ms, size_bytes)
        return {
            "status": "rendered",
            "url": url,
            "render_time_ms": render_time_ms,
            "size_bytes": size_bytes,
        }

    try:
        return asyncio.run(_run())
    except Exception as exc:
        logger.error("Render failed for %s: %s", url, exc)
        try:
            raise self.retry(exc=exc)
        except self.MaxRetriesExceededError:
            return {"status": "error", "url": url, "error": str(exc)}


@celery_app.task(name="app.workers.render_task.reset_daily_api_counters")
def reset_daily_api_counters() -> dict:
    """Nightly beat task — resets requests_today on all API keys."""

    async def _run() -> dict:
        from app.database.connection import AsyncSessionLocal
        from app.services.auth import reset_daily_counters

        async with AsyncSessionLocal() as db:
            await reset_daily_counters(db)
        return {"status": "ok", "message": "Daily counters reset."}

    return asyncio.run(_run())
