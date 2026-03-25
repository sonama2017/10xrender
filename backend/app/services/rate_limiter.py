"""
Redis sliding-window rate limiter.

Uses a sorted set per API key where members are microsecond timestamps.
Window size is configurable; default is 60 requests per 60 seconds.

Plan-aware: each subscription tier has its own per-minute limit.
"""

import time

import redis.asyncio as aioredis

from app.config import get_settings

settings = get_settings()

_KEY_PREFIX = "ratelimit:"
_ABUSE_PREFIX = "abuse:urls:"

# ── Plan-aware limits ────────────────────────────────────────────────────────
PLAN_LIMITS: dict[str, int] = {
    "free": 100,
    "pro": 500,
    "enterprise": 2000,
}


class RateLimiter:
    def __init__(self, redis: aioredis.Redis) -> None:
        self._r = redis

    async def is_allowed(
        self,
        identifier: str,
        limit: int | None = None,
        window_seconds: int = 60,
        plan: str | None = None,
    ) -> tuple[bool, int]:
        """
        Sliding-window rate limiter.

        Args:
            identifier: unique key (e.g. api_key_id)
            limit: max requests per window (overrides plan default)
            window_seconds: rolling window duration
            plan: subscription plan name for plan-aware limits

        Returns:
            (allowed, remaining) — remaining is how many requests are left.
        """
        if limit is not None:
            effective_limit = limit
        elif plan and plan in PLAN_LIMITS:
            effective_limit = PLAN_LIMITS[plan]
        else:
            effective_limit = settings.rate_limit_per_minute

        key = f"{_KEY_PREFIX}{identifier}"
        now = time.time()
        window_start = now - window_seconds

        pipe = self._r.pipeline()
        # Remove entries outside the window
        pipe.zremrangebyscore(key, "-inf", window_start)
        # Count entries within the window
        pipe.zcard(key)
        # Add current request timestamp (score = timestamp, member = microsecond)
        pipe.zadd(key, {str(time.time_ns()): now})
        # Expire the key after the window to avoid orphaned keys
        pipe.expire(key, window_seconds + 1)
        results = await pipe.execute()

        count_in_window: int = results[1]

        if count_in_window >= effective_limit:
            # Remove the entry we just added (request rejected)
            await self._r.zremrangebyscore(key, now, now)
            remaining = 0
            return False, remaining

        remaining = effective_limit - count_in_window - 1
        return True, remaining

    async def check_abuse(
        self,
        identifier: str,
        url: str,
        max_unique_urls: int = 1000,
        window_seconds: int = 3600,
    ) -> bool:
        """
        Detect URL enumeration abuse: block if a single key queries
        more than max_unique_urls unique URLs within the window.

        Returns True if abuse detected.
        """
        key = f"{_ABUSE_PREFIX}{identifier}"
        await self._r.sadd(key, url)
        await self._r.expire(key, window_seconds)
        unique_count = await self._r.scard(key)
        return unique_count > max_unique_urls

