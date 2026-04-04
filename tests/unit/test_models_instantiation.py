from __future__ import annotations

from datetime import UTC, datetime
from decimal import Decimal

from src.db.models import (
    Alert,
    FeatureVector,
    MLModelVersion,
    OhlcvBar,
    Portfolio,
    Position,
    RiskEvent,
    SecFiling,
    Signal,
    Ticker,
    Trade,
    User,
)


def test_can_instantiate_core_models() -> None:
    ticker = Ticker(symbol="MDRX", exchange="NASDAQ", company_name="Allscripts", is_active=True)
    assert ticker.symbol == "MDRX"

    ohlcv = OhlcvBar(
        time=datetime.now(UTC),
        symbol="MDRX",
        timeframe="1m",
        open=Decimal("1.100000"),
        high=Decimal("1.200000"),
        low=Decimal("1.050000"),
        close=Decimal("1.180000"),
        volume=100_000,
    )
    assert ohlcv.timeframe == "1m"

    feature = FeatureVector(time=datetime.now(UTC), symbol="MDRX", timeframe="1m", rsi_14=65.0)
    assert feature.rsi_14 == 65.0

    signal = Signal(
        time=datetime.now(UTC),
        symbol="MDRX",
        composite_score=78.2,
        signal_level="BUY",
        confidence_pct=0.83,
    )
    assert signal.signal_level == "BUY"


def test_can_instantiate_supporting_models() -> None:
    filing = SecFiling(
        filed_at=datetime.now(UTC),
        cik="0001234567",
        form_type="8-K",
        accession_no="0001234567-26-000001",
        filing_url="https://www.sec.gov/ixviewer/ix.html",
    )
    assert filing.form_type == "8-K"

    user = User(email="user@example.com", hashed_password="hashed")
    portfolio = Portfolio(
        name="Main",
        mode="PAPER",
        initial_capital=Decimal("10000.00"),
        current_cash=Decimal("9500.00"),
        user=user,
    )
    assert portfolio.mode == "PAPER"

    position = Position(
        portfolio=portfolio,
        symbol="MDRX",
        entry_price=Decimal("1.10"),
        shares=1000,
    )
    trade = Trade(
        portfolio=portfolio,
        position=position,
        symbol="MDRX",
        side="BUY",
        shares=1000,
        price=Decimal("1.10"),
        executed_at=datetime.now(UTC),
        mode="PAPER",
    )
    assert trade.side == "BUY"

    risk_event = RiskEvent(
        event_type="RULE_BREACH",
        triggered_at=datetime.now(UTC),
        reason="Max drawdown breached",
    )
    alert = Alert(
        alert_type="BUY",
        message="Signal fired",
        channels_sent=["telegram"],
        status="PENDING",
    )
    model = MLModelVersion(
        model_type="LGBM_CLASSIFIER",
        version="1.0.0",
        trained_at=datetime.now(UTC),
        artifact_path="mlflow://runs/abc/artifacts/model",
    )

    assert risk_event.event_type == "RULE_BREACH"
    assert alert.status == "PENDING"
    assert model.version == "1.0.0"
