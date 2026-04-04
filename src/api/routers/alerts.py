from fastapi import APIRouter

router = APIRouter()


@router.get("/status")
async def alerts_status() -> dict[str, str]:
    return {"status": "alerts-router-ready"}
