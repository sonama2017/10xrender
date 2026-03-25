"""RenderRequest model — audit log of every render call."""

import enum
import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, Integer, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class RenderStatusEnum(str, enum.Enum):
    hit = "hit"       # served from cache
    miss = "miss"     # freshly rendered
    error = "error"   # render failed


class RenderRequest(Base):
    __tablename__ = "render_requests"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    api_key_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("api_keys.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    url: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[RenderStatusEnum] = mapped_column(
        Enum(RenderStatusEnum, name="render_status_enum"), nullable=False
    )
    render_time_ms: Mapped[int | None] = mapped_column(Integer, nullable=True)
    cached: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    user_agent: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False, index=True
    )

    # Relationships
    api_key: Mapped["APIKey"] = relationship("APIKey", back_populates="render_requests")  # noqa: F821

    def __repr__(self) -> str:
        return f"<RenderRequest url={self.url!r} status={self.status}>"
