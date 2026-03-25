"""API router — aggregates all v1 sub-routers."""

from fastapi import APIRouter

from app.api.v1 import (
    admin,
    analytics,
    audit,
    auth,
    billing,
    dashboard,
    debug,
    errors,
    notifications,
    purge,
    render,
    screenshot,
    seo_test,
    sitemap,
    sites,
    teams,
    users,
)

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(render.router)
api_router.include_router(purge.router)
api_router.include_router(screenshot.router)
api_router.include_router(auth.router)
api_router.include_router(analytics.router)
api_router.include_router(users.router)
api_router.include_router(billing.router)
api_router.include_router(dashboard.router)
api_router.include_router(sites.router)
api_router.include_router(admin.router)
api_router.include_router(notifications.router)
api_router.include_router(debug.router)
# ── 10x Feature Routes ──
api_router.include_router(sitemap.router)
api_router.include_router(errors.router)
api_router.include_router(teams.router)
api_router.include_router(audit.router)
api_router.include_router(seo_test.router)
