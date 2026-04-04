from __future__ import annotations

import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from uuid import uuid4

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import Response
from prometheus_client import CONTENT_TYPE_LATEST, Counter, Histogram, generate_latest
from starlette.middleware.base import BaseHTTPMiddleware

from src.api.routers import api_router
from src.core.config import settings
from src.core.logging import configure_logging

try:
    from sentry_sdk import init as sentry_init
    from sentry_sdk.integrations.fastapi import FastApiIntegration
except Exception:  # noqa: BLE001
    sentry_init = None
    FastApiIntegration = None

try:
    from src.db.session import connect_db, disconnect_db
except Exception:  # noqa: BLE001

    async def connect_db() -> None:
        return None

    async def disconnect_db() -> None:
        return None


try:
    from src.ingestion.kafka_consumer import start_kafka_consumer, stop_kafka_consumer
except Exception:  # noqa: BLE001

    async def start_kafka_consumer() -> None:
        return None

    async def stop_kafka_consumer() -> None:
        return None


REQUEST_COUNT = Counter(
    "psaa_http_requests_total",
    "Total HTTP requests",
    ["method", "path", "status_code"],
)
REQUEST_LATENCY = Histogram(
    "psaa_http_request_duration_seconds",
    "HTTP request latency in seconds",
    ["method", "path"],
)
logger = logging.getLogger(__name__)


class RequestIDMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):  # type: ignore[no-untyped-def]
        request_id = request.headers.get("X-Request-ID", str(uuid4()))
        request.state.request_id = request_id
        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id
        return response


class PrometheusMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):  # type: ignore[no-untyped-def]
        with REQUEST_LATENCY.labels(request.method, request.url.path).time():
            response = await call_next(request)
        REQUEST_COUNT.labels(request.method, request.url.path, response.status_code).inc()
        return response


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    configure_logging()
    try:
        await connect_db()
    except Exception:  # noqa: BLE001
        logger.exception("db_startup_failed")
    try:
        await start_kafka_consumer()
    except Exception:  # noqa: BLE001
        logger.exception("kafka_startup_failed")

    try:
        yield
    finally:
        try:
            await stop_kafka_consumer()
        except Exception:  # noqa: BLE001
            logger.exception("kafka_shutdown_failed")
        try:
            await disconnect_db()
        except Exception:  # noqa: BLE001
            logger.exception("db_shutdown_failed")


def create_app() -> FastAPI:
    if settings.sentry_dsn and sentry_init and FastApiIntegration:
        sentry_init(dsn=settings.sentry_dsn, integrations=[FastApiIntegration()])

    app = FastAPI(title="PSAA API", version="0.1.0", lifespan=lifespan)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.add_middleware(GZipMiddleware, minimum_size=500)
    app.add_middleware(RequestIDMiddleware)
    app.add_middleware(PrometheusMiddleware)

    @app.get("/health")
    async def health() -> dict[str, str]:
        return {
            "status": "ok",
            "version": "0.1.0",
            "environment": settings.environment,
        }

    @app.get("/metrics")
    async def metrics() -> Response:
        return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)

    app.include_router(api_router, prefix="/api/v1")
    return app


app = create_app()
