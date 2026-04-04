from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from uuid import UUID

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, Numeric, String, func
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.db.models.base import Base, TimestampMixin, UUIDMixin


class Portfolio(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "portfolios"

    name: Mapped[str] = mapped_column(String(128), nullable=False)
    mode: Mapped[str] = mapped_column(String(16), nullable=False)
    initial_capital: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False)
    current_cash: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    user_id: Mapped[UUID | None] = mapped_column(
        PG_UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )

    positions = relationship("Position", back_populates="portfolio", lazy="selectin")
    trades = relationship("Trade", back_populates="portfolio", lazy="selectin")


class Position(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "positions"

    portfolio_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True), ForeignKey("portfolios.id", ondelete="CASCADE"), nullable=False
    )
    symbol: Mapped[str] = mapped_column(
        String(16), ForeignKey("tickers.symbol", ondelete="RESTRICT"), nullable=False
    )
    entry_price: Mapped[Decimal] = mapped_column(Numeric(12, 6), nullable=False)
    shares: Mapped[int] = mapped_column(Integer, nullable=False)
    stop_loss: Mapped[Decimal | None] = mapped_column(Numeric(12, 6), nullable=True)
    target_1: Mapped[Decimal | None] = mapped_column(Numeric(12, 6), nullable=True)
    target_2: Mapped[Decimal | None] = mapped_column(Numeric(12, 6), nullable=True)
    signal_id: Mapped[UUID | None] = mapped_column(
        PG_UUID(as_uuid=True), ForeignKey("signals.id", ondelete="SET NULL"), nullable=True
    )
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="OPEN")
    opened_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    closed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    close_reason: Mapped[str | None] = mapped_column(String(32), nullable=True)

    portfolio = relationship("Portfolio", back_populates="positions", lazy="joined")
    trades = relationship("Trade", back_populates="position", lazy="selectin")


class Trade(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "trades"

    portfolio_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True), ForeignKey("portfolios.id", ondelete="CASCADE"), nullable=False
    )
    position_id: Mapped[UUID | None] = mapped_column(
        PG_UUID(as_uuid=True), ForeignKey("positions.id", ondelete="SET NULL"), nullable=True
    )
    symbol: Mapped[str] = mapped_column(String(16), nullable=False)
    side: Mapped[str] = mapped_column(String(8), nullable=False)
    shares: Mapped[int] = mapped_column(Integer, nullable=False)
    price: Mapped[Decimal] = mapped_column(Numeric(12, 6), nullable=False)
    commission: Mapped[Decimal] = mapped_column(Numeric(8, 4), nullable=False, default=0)
    slippage_pct: Mapped[float] = mapped_column(Float, nullable=False, default=0)
    executed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    order_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    mode: Mapped[str] = mapped_column(String(16), nullable=False)
    pnl: Mapped[Decimal | None] = mapped_column(Numeric(14, 4), nullable=True)
    return_pct: Mapped[float | None] = mapped_column(Float, nullable=True)

    portfolio = relationship("Portfolio", back_populates="trades", lazy="joined")
    position = relationship("Position", back_populates="trades", lazy="joined")
