"""SEO and Open Graph testing API routes."""

from typing import Annotated

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db, get_current_user
from app.models.user import User
from app.services import seo_tester as svc

router = APIRouter(prefix="/seo-test", tags=["SEO Testing"])


class TestRequest(BaseModel):
    url: str


@router.post("")
async def run_seo_test(
    body: TestRequest,
    user: Annotated[User, Depends(get_current_user)],
):
    result = await svc.test_seo(body.url)
    return result.to_dict()


@router.post("/og")
async def run_og_test(
    body: TestRequest,
    user: Annotated[User, Depends(get_current_user)],
):
    return await svc.test_og(body.url)
