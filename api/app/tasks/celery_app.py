# app/tasks/celery_app.py
from celery import Celery
from app.core.config import settings

REDIS_URL_DB_0 = f"redis://:{settings.REDIS_PASSWORD}@{settings.REDIS_HOST}:{settings.REDIS_PORT}/0"
REDIS_URL_DB_1 = f"redis://:{settings.REDIS_PASSWORD}@{settings.REDIS_HOST}:{settings.REDIS_PORT}/1"


celery_app = Celery(
    settings.SERVER_NAME,
    broker=REDIS_URL_DB_0, 
    backend=REDIS_URL_DB_1
)


celery_app.autodiscover_tasks(['app.tasks'])