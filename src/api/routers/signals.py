from fastapi import APIRouter

router = APIRouter()


@router.get("/status")
async def signals_status() -> dict[str, str]:
    return {"status": "signals-router-ready"}
