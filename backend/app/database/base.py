"""
Declarative base for all ORM models.
Import all models here so Alembic can detect them for autogenerate.
"""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


# ── End of Base ──────────────────────────────────────────────────────────

