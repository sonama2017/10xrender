"""
Application configuration using pydantic-settings.
All values are read from environment variables or .env file.
"""

from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ── Application ────────────────────────────────────────────────────────────
    app_env: str = "development"
    debug: bool = True
    secret_key: str = "change-me"
    project_name: str = "Prerender SaaS"
    api_v1_prefix: str = "/api/v1"

    # ── Database ────────────────────────────────────────────────────────────────
    database_url: str = (
        "postgresql+asyncpg://prerender:prerender_password@localhost:5432/prerender_db"
    )
    db_pool_size: int = 10
    db_max_overflow: int = 20

    # ── Redis ───────────────────────────────────────────────────────────────────
    redis_url: str = "redis://localhost:6379/0"

    # ── Celery ──────────────────────────────────────────────────────────────────
    celery_broker_url: str = "redis://localhost:6379/1"
    celery_result_backend: str = "redis://localhost:6379/2"

    # ── Rendering ───────────────────────────────────────────────────────────────
    render_timeout: int = 30          # seconds
    cache_ttl: int = 604_800          # seconds (7 days)
    browser_pool_size: int = 5
    max_url_length: int = 2048

    # ── Rate limiting ───────────────────────────────────────────────────────────
    rate_limit_per_minute: int = 60


@lru_cache
def get_settings() -> Settings:
    """Return a cached singleton Settings instance."""
    return Settings()
