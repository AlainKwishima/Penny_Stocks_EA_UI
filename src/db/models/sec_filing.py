from __future__ import annotations

from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.db.models.base import Base, TimestampMixin, UUIDMixin


class SecFiling(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "sec_filings"

    filed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    symbol: Mapped[str | None] = mapped_column(
        String(16), ForeignKey("tickers.symbol", ondelete="SET NULL"), nullable=True
    )
    cik: Mapped[str] = mapped_column(String(16), nullable=False, index=True)
    form_type: Mapped[str] = mapped_column(String(16), nullable=False)
    accession_no: Mapped[str] = mapped_column(String(32), nullable=False, unique=True)
    filing_url: Mapped[str] = mapped_column(String(1024), nullable=False)
    raw_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    catalyst_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    has_dilution: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    has_going_concern: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    keywords: Mapped[list[str] | None] = mapped_column(ARRAY(String), nullable=True)
    sentiment_score: Mapped[float | None] = mapped_column(Float, nullable=True)

    ticker = relationship("Ticker", back_populates="sec_filings", lazy="joined")
