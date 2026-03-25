"""Audit log service — create and query audit trail entries."""

import uuid
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.audit_log import AuditLog


async def log_action(
    db: AsyncSession,
    user_id: uuid.UUID,
    action: str,
    resource_type: str,
    resource_id: str | None = None,
    details: str | None = None,
    metadata_json: dict | None = None,
    ip_address: str | None = None,
) -> AuditLog:
    entry = AuditLog(
        user_id=user_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        details=details,
        metadata_json=metadata_json,
        ip_address=ip_address,
    )
    db.add(entry)
    await db.flush()
    return entry


async def list_audit_logs(
    db: AsyncSession,
    user_id: uuid.UUID,
    action: str | None = None,
    resource_type: str | None = None,
    skip: int = 0,
    limit: int = 50,
) -> list[AuditLog]:
    query = select(AuditLog).where(AuditLog.user_id == user_id)
    if action:
        query = query.where(AuditLog.action == action)
    if resource_type:
        query = query.where(AuditLog.resource_type == resource_type)
    query = query.order_by(AuditLog.created_at.desc()).offset(skip).limit(limit)
    result = await db.execute(query)
    return list(result.scalars().all())


async def get_audit_summary(db: AsyncSession, user_id: uuid.UUID) -> dict:
    """Get a summary of audit actions for export."""
    from sqlalchemy import func

    total = await db.execute(
        select(func.count(AuditLog.id)).where(AuditLog.user_id == user_id)
    )
    by_action = await db.execute(
        select(AuditLog.action, func.count(AuditLog.id))
        .where(AuditLog.user_id == user_id)
        .group_by(AuditLog.action)
    )
    return {
        "total_entries": total.scalar() or 0,
        "by_action": {action: count for action, count in by_action.all()},
    }
