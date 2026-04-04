import sys
from collections.abc import Generator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

ROOT_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT_DIR))


@pytest.fixture
def client() -> Generator[TestClient, None, None]:
    from src.api.main import app

    with TestClient(app) as test_client:
        yield test_client
