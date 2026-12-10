from celery import Celery
from celery.schedules import crontab

from app.config import settings

celery_app = Celery(
    "craftleads",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=["app.tasks.scrape_tasks"],
)

celery_app.conf.timezone = "Asia/Kolkata"
celery_app.conf.beat_schedule = {
    "scrape-all-districts-twice-daily": {
        "task": "app.tasks.scrape_tasks.scrape_all_districts",
        "schedule": crontab(hour="6,18", minute=0),
    },
}
