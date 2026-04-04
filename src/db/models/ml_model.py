from __future__ import annotations

from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, Integer, String, Text
from sqlalchemy.dialects.postgresql import ARRAY, JSON
from sqlalchemy.orm import Mapped, mapped_column

from src.db.models.base import Base, TimestampMixin, UUIDMixin


class MLModelVersion(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "ml_model_versions"

    model_type: Mapped[str] = mapped_column(String(32), nullable=False)
    version: Mapped[str] = mapped_column(String(32), nullable=False)
    trained_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    training_samples: Mapped[int | None] = mapped_column(Integer, nullable=True)
    validation_auc: Mapped[float | None] = mapped_column(Float, nullable=True)
    validation_precision: Mapped[float | None] = mapped_column(Float, nullable=True)
    validation_recall: Mapped[float | None] = mapped_column(Float, nullable=True)
    feature_names: Mapped[list[str] | None] = mapped_column(ARRAY(String), nullable=True)
    hyperparams: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    artifact_path: Mapped[str] = mapped_column(String(1024), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    promoted_by: Mapped[str | None] = mapped_column(String(128), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    mlflow_run_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
