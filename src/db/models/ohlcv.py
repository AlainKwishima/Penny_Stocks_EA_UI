from __future__ import annotations

from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    BigInteger,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    PrimaryKeyConstraint,
    String,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.db.models.base import Base


class OhlcvBar(Base):
    __tablename__ = "ohlcv_bars"

    time: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    symbol: Mapped[str] = mapped_column(
        String(16), ForeignKey("tickers.symbol", ondelete="CASCADE"), nullable=False, index=True
    )
    timeframe: Mapped[str] = mapped_column(String(8), nullable=False)
    open: Mapped[Decimal] = mapped_column(Numeric(12, 6), nullable=False)
    high: Mapped[Decimal] = mapped_column(Numeric(12, 6), nullable=False)
    low: Mapped[Decimal] = mapped_column(Numeric(12, 6), nullable=False)
    close: Mapped[Decimal] = mapped_column(Numeric(12, 6), nullable=False)
    volume: Mapped[int] = mapped_column(BigInteger, nullable=False)
    vwap: Mapped[Decimal | None] = mapped_column(Numeric(12, 6), nullable=True)
    trade_count: Mapped[int | None] = mapped_column(Integer, nullable=True)

    ticker = relationship("Ticker", back_populates="ohlcv_1min", lazy="joined")

    __table_args__ = (
        PrimaryKeyConstraint("time", "symbol", "timeframe"),
        Index("ix_ohlcv_symbol_time", "symbol", "time"),
    )
