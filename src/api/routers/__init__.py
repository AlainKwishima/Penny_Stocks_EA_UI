from fastapi import APIRouter

from src.api.routers import alerts, backtest, market, risk, signals, trading

api_router = APIRouter()
api_router.include_router(market.router, prefix="/market", tags=["market"])
api_router.include_router(signals.router, prefix="/signals", tags=["signals"])
api_router.include_router(risk.router, prefix="/risk", tags=["risk"])
api_router.include_router(backtest.router, prefix="/backtest", tags=["backtest"])
api_router.include_router(trading.router, prefix="/trading", tags=["trading"])
api_router.include_router(alerts.router, prefix="/alerts", tags=["alerts"])
