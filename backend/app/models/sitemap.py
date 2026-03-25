"""Sitemap and SitemapUrl models for sitemap monitoring."""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class Sitemap(Base):
    __tablename__ = "sitemaps"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False, index=True,
    )
    site_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("sites.id", ondelete="CASCADE"),
        nullable=False, index=True,
    )
    url: Mapped[str] = mapped_column(String(1024), nullable=False)
    total_urls: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    reload_interval: Mapped[str] = mapped_column(String(20), default="weekly", nullable=False)
    last_checked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="pending", nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    # Relationships
    user: Mapped["User"] = relationship("User")  # noqa: F821
    urls: Mapped[list["SitemapUrl"]] = relationship("SitemapUrl", back_populates="sitemap", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Sitemap id={self.id} url={self.url}>"


class SitemapUrl(Base):
    __tablename__ = "sitemap_urls"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    sitemap_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("sitemaps.id", ondelete="CASCADE"),
        nullable=False, index=True,
    )
    loc: Mapped[str] = mapped_column(Text, nullable=False)
    lastmod: Mapped[str | None] = mapped_column(String(64), nullable=True)
    changefreq: Mapped[str | None] = mapped_column(String(20), nullable=True)
    priority: Mapped[str | None] = mapped_column(String(10), nullable=True)
    status_code: Mapped[int | None] = mapped_column(Integer, nullable=True)
    last_checked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    # Relationships
    sitemap: Mapped["Sitemap"] = relationship("Sitemap", back_populates="urls")

    def __repr__(self) -> str:
        return f"<SitemapUrl id={self.id} loc={self.loc[:50]}>"
