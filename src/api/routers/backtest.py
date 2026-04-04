from fastapi import APIRouter

router = APIRouter()


@router.get("/status")
async def backtest_status() -> dict[str, str]:
    return {"status": "backtest-router-ready"}
