"""
Celery application factory.
Configured with Redis as both broker and result backend.
"""

from celery import Celery

from app.config import get_settings

settings = get_settings()

celery_app = Celery(
    "prerender_worker",
    broker=settings.celery_broker_url,
    backend=settings.celery_result_backend,
    include=[
        "app.workers.render_task",
        "app.workers.purge_task",
    ],
)

celery_app.conf.update(
    # Serialization
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    # Timezone
    timezone="UTC",
    enable_utc=True,
    # Acknowledgement — only ack after task completes (safer for long renders)
    task_acks_late=True,
    task_reject_on_worker_lost=True,
    # Result TTL (keep results 1 hour)
    result_expires=3600,
    # Worker prefetch — 1 at a time since renders are expensive
    worker_prefetch_multiplier=1,
    # Beat schedule (nightly counter reset at 00:00 UTC)
    beat_schedule={
        "reset-daily-counters": {
            "task": "app.workers.render_task.reset_daily_api_counters",
            "schedule": 86400,   # every 24 hours
        },
    },
    # Retry policy
    task_default_retry_delay=5,   # seconds
    task_max_retries=3,
)
