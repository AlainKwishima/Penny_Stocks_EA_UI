from __future__ import annotations

from functools import lru_cache
from typing import ClassVar

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class DatabaseSettings(BaseSettings):
    url: str = "postgresql+asyncpg://psaa:psaa@localhost:5432/psaa"
    pool_size: int = 20
    max_overflow: int = 10


class RedisSettings(BaseSettings):
    url: str = "redis://localhost:6379/0"
    cache_ttl_seconds: int = 300


class KafkaSettings(BaseSettings):
    MARKET_TRADES: ClassVar[str] = "psaa.market.trades"
    OHLCV_1MIN: ClassVar[str] = "psaa.ohlcv.1min"
    SIGNALS: ClassVar[str] = "psaa.signals.generated"
    SEC_FILINGS: ClassVar[str] = "psaa.sec.filings"
    RISK_EVENTS: ClassVar[str] = "psaa.risk.events"
    ALERTS: ClassVar[str] = "psaa.alerts.outbound"

    bootstrap_servers: str = "localhost:9092"
    topics: dict[str, str] = Field(
        default_factory=lambda: {
            "MARKET_TRADES": KafkaSettings.MARKET_TRADES,
            "OHLCV_1MIN": KafkaSettings.OHLCV_1MIN,
            "SIGNALS": KafkaSettings.SIGNALS,
            "SEC_FILINGS": KafkaSettings.SEC_FILINGS,
            "RISK_EVENTS": KafkaSettings.RISK_EVENTS,
            "ALERTS": KafkaSettings.ALERTS,
        }
    )


class PolygonSettings(BaseSettings):
    api_key: str = ""
    ws_url: str = "wss://socket.polygon.io/stocks"


class FinnhubSettings(BaseSettings):
    api_key: str = ""
    ws_url: str = "wss://ws.finnhub.io"


class MLSettings(BaseSettings):
    model_dir: str = "./models"
    retrain_threshold_auc: float = 0.58
    feature_drift_threshold: float = 0.30
    min_training_samples: int = 10000
    model_config = SettingsConfigDict(protected_namespaces=("settings_",))


class RiskSettings(BaseSettings):
    max_position_size_pct: float = 0.05
    max_daily_loss_pct: float = 0.03
    max_drawdown_pct: float = 0.15
    max_open_positions: int = 15
    auto_block_pump_threshold: float = 0.70


class Settings(BaseSettings):
    environment: str = "development"
    debug: bool = False
    secret_key: str = "change-me-in-production"
    cors_origins: list[str] = Field(default_factory=lambda: ["*"])
    sentry_dsn: str = ""

    database: DatabaseSettings = DatabaseSettings()
    redis: RedisSettings = RedisSettings()
    kafka: KafkaSettings = KafkaSettings()
    polygon: PolygonSettings = PolygonSettings()
    finnhub: FinnhubSettings = FinnhubSettings()
    ml: MLSettings = MLSettings()
    risk: RiskSettings = RiskSettings()

    model_config = SettingsConfigDict(
        env_prefix="PSAA_",
        env_nested_delimiter="__",
        extra="ignore",
        protected_namespaces=("settings_",),
    )


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
