from collections.abc import AsyncGenerator

from sqlalchemy.ext.asyncio import AsyncSession

from src.db.session import get_session


async def get_db_session() -> AsyncGenerator[AsyncSession, None]:
    """Dependency injector for async DB sessions."""
    async for session in get_session():
        yield session
