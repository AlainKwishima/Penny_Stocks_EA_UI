from __future__ import annotations

from datetime import datetime

from sqlalchemy import BigInteger, Boolean, DateTime, Float, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.db.models.base import Base, TimestampMixin, UUIDMixin


class Ticker(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "tickers"

    symbol: Mapped[str] = mapped_column(String(16), nullable=False, unique=True, index=True)
    exchange: Mapped[str] = mapped_column(String(32), nullable=False)
    company_name: Mapped[str] = mapped_column(String(255), nullable=False)
    sector: Mapped[str | None] = mapped_column(String(128), nullable=True)
    float_shares: Mapped[int | None] = mapped_column(BigInteger, nullable=True)
    market_cap: Mapped[int | None] = mapped_column(BigInteger, nullable=True)
    short_interest_pct: Mapped[float | None] = mapped_column(Float, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    last_data_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    ohlcv_1min = relationship("OhlcvBar", back_populates="ticker", lazy="selectin")
    signals = relationship("Signal", back_populates="ticker", lazy="selectin")
    sec_filings = relationship("SecFiling", back_populates="ticker", lazy="selectin")
