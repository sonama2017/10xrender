"""Team management service — invite members, manage roles."""

import uuid
from datetime import datetime, timezone

from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.team import TeamMember, TeamRole


async def invite_member(
    db: AsyncSession, owner_id: uuid.UUID,
    member_email: str, role: str = "member",
) -> TeamMember:
    # Check for existing invite
    existing = await db.execute(
        select(TeamMember).where(
            TeamMember.owner_id == owner_id,
            TeamMember.member_email == member_email,
        )
    )
    if existing.scalar_one_or_none():
        raise ValueError("Member already invited")

    member = TeamMember(
        owner_id=owner_id,
        member_email=member_email,
        role=TeamRole(role) if role in [r.value for r in TeamRole] else TeamRole.MEMBER,
        status="pending",
    )
    db.add(member)
    await db.flush()
    return member


async def list_team(db: AsyncSession, owner_id: uuid.UUID) -> list[TeamMember]:
    result = await db.execute(
        select(TeamMember)
        .where(TeamMember.owner_id == owner_id)
        .order_by(TeamMember.invited_at.desc())
    )
    return list(result.scalars().all())


async def update_member_role(
    db: AsyncSession, member_id: uuid.UUID, owner_id: uuid.UUID, role: str,
) -> TeamMember | None:
    result = await db.execute(
        select(TeamMember).where(
            TeamMember.id == member_id,
            TeamMember.owner_id == owner_id,
        )
    )
    member = result.scalar_one_or_none()
    if member:
        member.role = TeamRole(role) if role in [r.value for r in TeamRole] else member.role
        await db.flush()
    return member


async def remove_member(db: AsyncSession, member_id: uuid.UUID, owner_id: uuid.UUID) -> bool:
    result = await db.execute(
        select(TeamMember).where(
            TeamMember.id == member_id,
            TeamMember.owner_id == owner_id,
        )
    )
    member = result.scalar_one_or_none()
    if member:
        await db.delete(member)
        await db.flush()
        return True
    return False


async def get_team_count(db: AsyncSession, owner_id: uuid.UUID) -> int:
    from sqlalchemy import func
    result = await db.execute(
        select(func.count(TeamMember.id)).where(TeamMember.owner_id == owner_id)
    )
    return result.scalar() or 0
