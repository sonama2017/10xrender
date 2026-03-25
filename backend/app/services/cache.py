"""
Redis-backed cache service.
Keys are SHA-256 hashes of the URL, prefixed with "render:".
"""

import hashlib

import redis.asyncio as aioredis

from app.config import get_settings

settings = get_settings()

_RENDER_PREFIX = "render:"
_META_PREFIX = "meta:"


def _url_hash(url: str) -> str:
    """Return SHA-256 hex digest of *url*."""
    return hashlib.sha256(url.encode()).hexdigest()


def _render_key(url: str) -> str:
    return f"{_RENDER_PREFIX}{_url_hash(url)}"


def _meta_key(url: str) -> str:
    return f"{_META_PREFIX}{_url_hash(url)}"


class CacheService:
    def __init__(self, redis: aioredis.Redis) -> None:
        self._r = redis

    async def get(self, url: str) -> str | None:
        """Return cached HTML for *url*, or None on miss."""
        key = _render_key(url)
        value: str | None = await self._r.get(key)
        return value

    async def set(self, url: str, html: str, ttl: int | None = None) -> None:
        """Store rendered HTML for *url* with optional TTL override."""
        key = _render_key(url)
        effective_ttl = ttl if ttl is not None else settings.cache_ttl
        await self._r.setex(key, effective_ttl, html)

    async def delete(self, url: str) -> bool:
        """Invalidate cache for *url*. Returns True if a key was deleted."""
        key = _render_key(url)
        deleted = await self._r.delete(key)
        return bool(deleted)

    async def delete_many(self, urls: list[str]) -> int:
        """Bulk invalidate. Returns number of keys deleted."""
        keys = [_render_key(u) for u in urls]
        result = await self._r.delete(*keys)
        return int(result)

    async def ttl(self, url: str) -> int:
        """Return remaining TTL in seconds, -2 if key missing."""
        return await self._r.ttl(_render_key(url))

    async def exists(self, url: str) -> bool:
        return bool(await self._r.exists(_render_key(url)))

    @staticmethod
    def url_hash(url: str) -> str:
        return _url_hash(url)
