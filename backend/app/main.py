"""
FastAPI application factory.

Lifespan:
  - Starts Playwright browser pool on startup
  - Creates DB tables in dev mode
  - Shuts down browser pool on shutdown
"""

from contextlib import asynccontextmanager
import asyncio
import sys

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

if sys.platform == "win32":
    asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())
from prometheus_fastapi_instrumentator import Instrumentator

from app.api.router import api_router
from app.api.v1.websocket import router as websocket_router
from app.config import get_settings
from app.database.connection import create_all_tables
from app.services.renderer import renderer

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # ── Startup ─────────────────────────────────────────────────────────────────
    if settings.app_env == "development":
        # Auto-create tables in dev (use Alembic migrations in production)
        await create_all_tables()

    await renderer.startup()
    yield

    # ── Shutdown ────────────────────────────────────────────────────────────────
    await renderer.shutdown()


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.project_name,
        description=(
            "A scalable prerendering SaaS platform that renders JavaScript-heavy pages "
            "and returns static HTML snapshots to bots and crawlers."
        ),
        version="1.0.0",
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
        lifespan=lifespan,
    )

    # ── CORS ────────────────────────────────────────────────────────────────────
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"] if settings.debug else ["https://yourdomain.com", "http://localhost:3000", "http://localhost:3002", "http://127.0.0.1:3002"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # ── Prometheus metrics ──────────────────────────────────────────────────────
    Instrumentator(
        should_group_status_codes=False,
        excluded_handlers=["/health", "/metrics"],
    ).instrument(app).expose(app, endpoint="/metrics")

    # ── Routers ─────────────────────────────────────────────────────────────────
    app.include_router(api_router)
    app.include_router(websocket_router)

    # ── Health check ────────────────────────────────────────────────────────────
    @app.get("/health", tags=["Health"])
    async def health_check() -> dict:
        return {"status": "ok", "environment": settings.app_env}

    return app


app = create_app()
