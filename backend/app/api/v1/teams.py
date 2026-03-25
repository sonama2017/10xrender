"""Team management API routes."""

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db, get_current_user
from app.models.user import User
from app.services import team_service as svc

router = APIRouter(prefix="/teams", tags=["Teams"])


class InviteRequest(BaseModel):
    email: str
    role: str = "member"


class RoleUpdate(BaseModel):
    role: str


@router.get("")
async def list_team(
    user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db),
):
    members = await svc.list_team(db, user.id)
    return [
        {
            "id": str(m.id),
            "member_email": m.member_email,
            "role": m.role.value if hasattr(m.role, 'value') else m.role,
            "status": m.status,
            "invited_at": str(m.invited_at),
            "joined_at": str(m.joined_at) if m.joined_at else None,
        }
        for m in members
    ]


@router.post("/invite", status_code=status.HTTP_201_CREATED)
async def invite_member(
    body: InviteRequest,
    user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db),
):
    try:
        member = await svc.invite_member(db, user.id, body.email, body.role)
        return {
            "id": str(member.id),
            "member_email": member.member_email,
            "role": member.role.value if hasattr(member.role, 'value') else member.role,
            "status": member.status,
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.patch("/{member_id}/role")
async def update_role(
    member_id: uuid.UUID,
    body: RoleUpdate,
    user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db),
):
    member = await svc.update_member_role(db, member_id, user.id, body.role)
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    return {
        "id": str(member.id),
        "role": member.role.value if hasattr(member.role, 'value') else member.role,
    }


@router.delete("/{member_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_member(
    member_id: uuid.UUID,
    user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db),
):
    removed = await svc.remove_member(db, member_id, user.id)
    if not removed:
        raise HTTPException(status_code=404, detail="Member not found")
