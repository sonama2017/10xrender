"""
Users and Auth Endpoints
"""
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_current_user, get_db
from app.schemas.user import UserCreate, UserResponse
from app.services.user_service import (
    create_user,
    get_user_by_email,
    verify_password,
    create_access_token,
)
from app.models.user import User

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: Annotated[User, Depends(get_current_user)]):
    return current_user


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    body: UserCreate,
    db: Annotated[AsyncSession, Depends(get_db)]
):
    existing = await get_user_by_email(db, body.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    user = await create_user(db, body.email, body.password)
    return user


@router.post("/token")
async def login_for_access_token(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    user = await get_user_by_email(db, form_data.username)
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(subject=user.id)
    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/password-reset", summary="Request password reset")
async def request_password_reset(
    body: UserCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict:
    """
    Placeholder password-reset flow.
    In production this would send a reset email with a signed token.
    For now it directly resets the password if the email exists.
    """
    from app.services.user_service import get_password_hash

    user = await get_user_by_email(db, body.email)
    if not user:
        # Return success even if user not found to prevent email enumeration
        return {"detail": "If an account with that email exists, a reset link has been sent."}

    user.hashed_password = get_password_hash(body.password)
    await db.commit()
    return {"detail": "Password has been reset successfully."}
