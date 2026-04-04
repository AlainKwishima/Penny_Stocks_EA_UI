from __future__ import annotations

from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Index, PrimaryKeyConstraint, String
from sqlalchemy.orm import Mapped, mapped_column

from src.db.models.base import Base


class FeatureVector(Base):
    __tablename__ = "feature_vectors"

    time: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    symbol: Mapped[str] = mapped_column(
        String(16), ForeignKey("tickers.symbol", ondelete="CASCADE"), nullable=False
    )
    timeframe: Mapped[str] = mapped_column(String(8), nullable=False)

    rsi_14: Mapped[float | None] = mapped_column(Float, nullable=True)
    ma_20: Mapped[float | None] = mapped_column(Float, nullable=True)
    ma_50: Mapped[float | None] = mapped_column(Float, nullable=True)
    ema_9: Mapped[float | None] = mapped_column(Float, nullable=True)
    ema_21: Mapped[float | None] = mapped_column(Float, nullable=True)
    bb_upper: Mapped[float | None] = mapped_column(Float, nullable=True)
    bb_lower: Mapped[float | None] = mapped_column(Float, nullable=True)
    bb_pct: Mapped[float | None] = mapped_column(Float, nullable=True)
    macd: Mapped[float | None] = mapped_column(Float, nullable=True)
    macd_signal: Mapped[float | None] = mapped_column(Float, nullable=True)
    macd_hist: Mapped[float | None] = mapped_column(Float, nullable=True)
    atr_14: Mapped[float | None] = mapped_column(Float, nullable=True)
    adx_14: Mapped[float | None] = mapped_column(Float, nullable=True)
    obv: Mapped[float | None] = mapped_column(Float, nullable=True)
    vol_ratio_10d: Mapped[float | None] = mapped_column(Float, nullable=True)
    vol_ratio_30d: Mapped[float | None] = mapped_column(Float, nullable=True)
    price_vs_ma20: Mapped[float | None] = mapped_column(Float, nullable=True)
    price_vs_vwap: Mapped[float | None] = mapped_column(Float, nullable=True)
    high_of_day_pct: Mapped[float | None] = mapped_column(Float, nullable=True)
    low_of_day_pct: Mapped[float | None] = mapped_column(Float, nullable=True)
    gap_pct: Mapped[float | None] = mapped_column(Float, nullable=True)
    pre_market_vol: Mapped[float | None] = mapped_column(Float, nullable=True)

    float_turnover: Mapped[float | None] = mapped_column(Float, nullable=True)
    normalized_price: Mapped[float | None] = mapped_column(Float, nullable=True)
    is_above_ma20: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    is_above_vwap: Mapped[bool | None] = mapped_column(Boolean, nullable=True)

    __table_args__ = (
        PrimaryKeyConstraint("time", "symbol", "timeframe"),
        Index("ix_features_symbol_time", "symbol", "time"),
    )
