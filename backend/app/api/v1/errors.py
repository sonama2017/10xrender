"""Error checker / 404 detection API routes."""

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db, get_current_user
from app.models.user import User
from app.services import error_checker as svc

router = APIRouter(prefix="/errors", tags=["Error Checker"])


class ScanRequest(BaseModel):
    url: str


@router.get("")
async def list_errors(
    user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db),
    site_id: uuid.UUID | None = None,
    status_code: int | None = None,
    skip: int = 0, limit: int = 50,
):
    errors = await svc.list_errors(db, user.id, site_id, status_code, skip, limit)
    return [
        {
            "id": str(e.id), "url": e.url,
            "status_code": e.status_code, "error_type": e.error_type,
            "source_url": e.source_url, "resolved": e.resolved,
            "last_checked_at": str(e.last_checked_at),
            "created_at": str(e.created_at),
        }
        for e in errors
    ]


@router.get("/stats")
async def error_stats(
    user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db),
):
    return await svc.get_error_stats(db, user.id)


@router.post("/scan")
async def scan_url(body: ScanRequest):
    return await svc.scan_url(body.url)


@router.post("/{error_id}/resolve")
async def resolve_error(
    error_id: uuid.UUID,
    user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db),
):
    error = await svc.resolve_error(db, error_id, user.id)
    if not error:
        raise HTTPException(status_code=404, detail="Error not found")
    return {"id": str(error.id), "resolved": error.resolved}
