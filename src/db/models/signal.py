from __future__ import annotations

from datetime import datetime
from decimal import Decimal

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Index, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.db.models.base import Base, TimestampMixin, UUIDMixin


class Signal(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "signals"

    time: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    symbol: Mapped[str] = mapped_column(
        String(16), ForeignKey("tickers.symbol", ondelete="CASCADE"), nullable=False
    )
    composite_score: Mapped[float] = mapped_column(Float, nullable=False)
    signal_level: Mapped[str] = mapped_column(String(32), nullable=False)
    confidence_pct: Mapped[float | None] = mapped_column(Float, nullable=True)

    lgbm_proba: Mapped[float | None] = mapped_column(Float, nullable=True)
    lstm_trend: Mapped[str | None] = mapped_column(String(32), nullable=True)
    lstm_confidence: Mapped[float | None] = mapped_column(Float, nullable=True)
    finbert_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    catalyst_bonus: Mapped[float | None] = mapped_column(Float, nullable=True)
    volume_anomaly_score: Mapped[float | None] = mapped_column(Float, nullable=True)

    pump_probability: Mapped[float | None] = mapped_column(Float, nullable=True)
    has_dilution_risk: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    has_going_concern: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    atr: Mapped[float | None] = mapped_column(Float, nullable=True)

    entry_low: Mapped[Decimal | None] = mapped_column(Numeric(12, 6), nullable=True)
    entry_high: Mapped[Decimal | None] = mapped_column(Numeric(12, 6), nullable=True)
    stop_loss: Mapped[Decimal | None] = mapped_column(Numeric(12, 6), nullable=True)
    target_1: Mapped[Decimal | None] = mapped_column(Numeric(12, 6), nullable=True)
    target_2: Mapped[Decimal | None] = mapped_column(Numeric(12, 6), nullable=True)
    suggested_size_pct: Mapped[float | None] = mapped_column(Float, nullable=True)

    outcome: Mapped[str | None] = mapped_column(String(32), nullable=True)
    outcome_return_pct: Mapped[float | None] = mapped_column(Float, nullable=True)
    outcome_time: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    ticker = relationship("Ticker", back_populates="signals", lazy="joined")

    __table_args__ = (Index("ix_signal_symbol_time", "symbol", "time"),)
