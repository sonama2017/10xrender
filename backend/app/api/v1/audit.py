"""Audit log API routes."""

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db, get_current_user
from app.models.user import User
from app.services import audit_service as svc

router = APIRouter(prefix="/audit", tags=["Audit"])


@router.get("")
async def list_audit_logs(
    user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db),
    action: str | None = None,
    resource_type: str | None = None,
    skip: int = 0, limit: int = 50,
):
    logs = await svc.list_audit_logs(db, user.id, action, resource_type, skip, limit)
    return [
        {
            "id": str(l.id),
            "action": l.action,
            "resource_type": l.resource_type,
            "resource_id": l.resource_id,
            "details": l.details,
            "ip_address": l.ip_address,
            "created_at": str(l.created_at),
        }
        for l in logs
    ]


@router.get("/export")
async def export_audit_summary(
    user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db),
):
    return await svc.get_audit_summary(db, user.id)
