from celery import Celery

from src.core.config import settings

celery_app = Celery(
    "psaa-workers",
    broker=settings.redis.url,
    backend=settings.redis.url,
)

celery_app.conf.task_default_queue = "psaa-default"
celery_app.conf.task_serializer = "json"
celery_app.conf.result_serializer = "json"
celery_app.conf.accept_content = ["json"]


@celery_app.task(name="psaa.ping")
def ping() -> str:
    return "pong"
