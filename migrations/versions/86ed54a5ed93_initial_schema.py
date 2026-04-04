"""initial_schema

Revision ID: 86ed54a5ed93
Revises: 
Create Date: 2026-04-04 14:11:34.426108

"""
from __future__ import annotations

from alembic import op
from src.db import models  # noqa: F401
from src.db.models import Base


revision = '86ed54a5ed93'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    bind = op.get_bind()
    Base.metadata.create_all(bind=bind)


def downgrade() -> None:
    bind = op.get_bind()
    Base.metadata.drop_all(bind=bind)
