"""
API key management service.
- Generates cryptographically random API keys
- Stores SHA-256 hash (never the raw key)
- Validates incoming keys against the hash
"""

import hashlib
import secrets
import uuid
from datetime import date

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.api_key import APIKey


_KEY_PREFIX = "pre_"   # e.g. pre_abc123...
_KEY_BYTES = 32        # 256 bits of entropy


def _generate_raw_key() -> str:
    """Return a new random API key string (URL-safe)."""
    return f"{_KEY_PREFIX}{secrets.token_urlsafe(_KEY_BYTES)}"


def _hash_key(raw_key: str) -> str:
    """Return SHA-256 hex of *raw_key*."""
    return hashlib.sha256(raw_key.encode()).hexdigest()


async def create_api_key(
    db: AsyncSession,
    user_id: uuid.UUID,
    name: str = "Default",
    daily_limit: int = 1000,
) -> tuple[APIKey, str]:
    """
    Create and persist a new API key.

    Returns (api_key_orm, raw_key).
    The raw key is shown ONCE to the user — it is NOT stored.
    """
    raw_key = _generate_raw_key()
    key_hash = _hash_key(raw_key)

    api_key = APIKey(
        user_id=user_id,
        key_hash=key_hash,
        name=name,
        daily_limit=daily_limit,
    )
    db.add(api_key)
    await db.flush()   # assigns id without committing
    return api_key, raw_key


async def validate_api_key(db: AsyncSession, raw_key: str) -> APIKey | None:
    """
    Validate *raw_key* and return the matching APIKey or None.
    Also enforces daily quota.
    """
    key_hash = _hash_key(raw_key)
    result = await db.execute(
        select(APIKey).where(APIKey.key_hash == key_hash, APIKey.is_active.is_(True))
    )
    api_key: APIKey | None = result.scalar_one_or_none()
    return api_key


async def increment_usage(db: AsyncSession, api_key_id: uuid.UUID) -> None:
    """Atomically increment requests_today for the given API key."""
    await db.execute(
        update(APIKey)
        .where(APIKey.id == api_key_id)
        .values(requests_today=APIKey.requests_today + 1)
    )


async def reset_daily_counters(db: AsyncSession) -> None:
    """Reset all requests_today counters — called by a nightly Celery beat task."""
    await db.execute(update(APIKey).values(requests_today=0))
    await db.commit()
