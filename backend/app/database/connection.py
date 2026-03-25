"""
SQLAlchemy async engine + session factory.
"""

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.config import get_settings

settings = get_settings()

engine = create_async_engine(
    settings.database_url,
    pool_size=settings.db_pool_size,
    max_overflow=settings.db_max_overflow,
    echo=settings.debug,
    future=True,
)

AsyncSessionLocal: async_sessionmaker[AsyncSession] = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
    autocommit=False,
)


async def create_all_tables() -> None:
    """Create all tables (used in dev/testing — use Alembic in production)."""
    from app.database.base import Base
    
    # Import models here to register them with Base.metadata before creating tables
    from app.models.user import User  # noqa
    from app.models.api_key import APIKey  # noqa
    from app.models.render_request import RenderRequest  # noqa
    from app.models.cache_entry import CacheEntry  # noqa
    from app.models.site import Site  # noqa
    from app.models.subscription import Subscription  # noqa
    from app.models.invoice import Invoice  # noqa
    from app.models.notification import Notification  # noqa

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
