# PSAA Backend

Backend foundation for Penny Stock AI Advisor (PSAA).

## Stack
- FastAPI + WebSocket
- TimescaleDB/Postgres
- Redis
- Kafka
- Celery
- MLFlow

## Quick Start
1. Copy env file:
   - `cp .env.example .env`
2. Start services:
   - `docker compose up --build`
3. Run tests:
   - `uv run pytest tests/test_smoke.py`
4. Lint:
   - `uv run ruff check src/`

## API
- Health: `GET /health`
- Metrics: `GET /metrics`
- Versioned routes: `/api/v1/*`
