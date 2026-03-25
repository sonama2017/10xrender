"""Billing and subscription endpoints."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_current_user, get_db
from app.models.api_key import APIKey
from app.models.user import PlanEnum, User
from app.schemas.billing import (
    BillingCheckoutResponse,
    BillingPlanResponse,
    BillingPortalResponse,
    BillingSubscribeRequest,
    BillingSummaryResponse,
)

router = APIRouter(prefix="/billing", tags=["Billing"])

PLAN_CATALOG: dict[str, BillingPlanResponse] = {
    "free": BillingPlanResponse(
        id="free",
        name="Starter",
        price_label="$0",
        description="For personal projects and proofs of concept.",
        request_quota_daily=1_000,
        cache_retention_days=7,
        features=[
            "1,000 renders/day",
            "7-day cache retention",
            "Basic screenshot API",
            "Community support",
        ],
    ),
    "pro": BillingPlanResponse(
        id="pro",
        name="Growth",
        price_label="$90/mo",
        description="For revenue-generating sites that need reliable indexing.",
        request_quota_daily=50_000,
        cache_retention_days=30,
        features=[
            "50,000 renders/day",
            "30-day cache retention",
            "Screenshot + purge workflows",
            "Priority support",
        ],
        highlighted=True,
    ),
    "enterprise": BillingPlanResponse(
        id="enterprise",
        name="Enterprise",
        price_label="Custom",
        description="For high-volume platforms and complex infra requirements.",
        request_quota_daily=500_000,
        cache_retention_days=365,
        features=[
            "500,000+ renders/day",
            "Long-lived cache policies",
            "SSO and dedicated onboarding",
            "Custom SLA + support",
        ],
    ),
}


def _portal_url_for_user(user_id: str) -> str:
    return f"https://billing.stripe.com/p/session/placeholder_for_user_{user_id}"


@router.get("/plans", response_model=list[BillingPlanResponse], summary="List pricing plans")
async def list_billing_plans() -> list[BillingPlanResponse]:
    return list(PLAN_CATALOG.values())


@router.get("/summary", response_model=BillingSummaryResponse, summary="Get billing summary")
async def get_billing_summary(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> BillingSummaryResponse:
    totals_result = await db.execute(
        select(
            func.count(APIKey.id),
            func.coalesce(func.sum(APIKey.requests_today), 0),
            func.coalesce(func.sum(APIKey.daily_limit), 0),
        ).where(APIKey.user_id == current_user.id, APIKey.is_active.is_(True))
    )
    api_keys_active, requests_today, total_daily_limit = totals_result.one()

    recommended_plan = None
    if current_user.plan == PlanEnum.free and requests_today >= 750:
        recommended_plan = "pro"
    elif current_user.plan == PlanEnum.pro and requests_today >= 40_000:
        recommended_plan = "enterprise"

    portal_url = _portal_url_for_user(str(current_user.id))

    return BillingSummaryResponse(
        current_plan=PLAN_CATALOG[current_user.plan.value],
        available_plans=list(PLAN_CATALOG.values()),
        api_keys_active=int(api_keys_active or 0),
        requests_today=int(requests_today or 0),
        total_daily_limit=int(total_daily_limit or 0),
        recommended_plan=recommended_plan,
        portal_url=portal_url,
    )

@router.get("/portal", response_model=BillingPortalResponse, summary="Get billing portal URL")
async def get_billing_portal(
    current_user: Annotated[User, Depends(get_current_user)],
):
    return BillingPortalResponse(portal_url=_portal_url_for_user(str(current_user.id)))

@router.post(
    "/subscribe",
    response_model=BillingCheckoutResponse,
    summary="Create a new subscription checkout session",
)
async def create_subscription(
    body: BillingSubscribeRequest,
    current_user: Annotated[User, Depends(get_current_user)],
):
    if body.plan_id not in ["pro", "enterprise"]:
        raise HTTPException(status_code=400, detail="Invalid plan ID")

    return BillingCheckoutResponse(
        checkout_url=f"https://checkout.stripe.com/pay/placeholder_{body.plan_id}"
    )
