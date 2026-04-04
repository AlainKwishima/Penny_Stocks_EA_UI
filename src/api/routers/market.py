from fastapi import APIRouter

router = APIRouter()


@router.get("/status")
async def market_status() -> dict[str, str]:
    return {"status": "market-router-ready"}
