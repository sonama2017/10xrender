"""Schemas for billing and plan catalog responses."""

from pydantic import BaseModel


class BillingPlanResponse(BaseModel):
    id: str
    name: str
    price_label: str
    description: str
    request_quota_daily: int
    cache_retention_days: int
    features: list[str]
    highlighted: bool = False


class BillingSummaryResponse(BaseModel):
    current_plan: BillingPlanResponse
    available_plans: list[BillingPlanResponse]
    api_keys_active: int
    requests_today: int
    total_daily_limit: int
    recommended_plan: str | None = None
    portal_url: str


class BillingPortalResponse(BaseModel):
    portal_url: str


class BillingSubscribeRequest(BaseModel):
    plan_id: str


class BillingCheckoutResponse(BaseModel):
    checkout_url: str