from fastapi import APIRouter

router = APIRouter()


@router.get("/status")
async def risk_status() -> dict[str, str]:
    return {"status": "risk-router-ready"}
