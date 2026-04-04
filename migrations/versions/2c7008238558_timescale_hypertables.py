"""timescale_hypertables

Revision ID: 2c7008238558
Revises: 86ed54a5ed93
Create Date: 2026-04-04 14:11:44.572322

"""
from __future__ import annotations

from alembic import op


revision = '2c7008238558'
down_revision = '86ed54a5ed93'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS timescaledb;")
    op.execute("SELECT create_hypertable('ohlcv_bars', 'time', if_not_exists => TRUE);")
    op.execute("SELECT create_hypertable('feature_vectors', 'time', if_not_exists => TRUE);")
    op.execute(
        "SELECT add_retention_policy('ohlcv_bars', INTERVAL '2 years', if_not_exists => TRUE);"
    )


def downgrade() -> None:
    op.execute("SELECT remove_retention_policy('ohlcv_bars', if_exists => TRUE);")
