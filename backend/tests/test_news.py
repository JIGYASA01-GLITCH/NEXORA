
import pytest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.core.database import Base, get_db


@pytest.fixture
def client():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    TestingSessionLocal = sessionmaker(
        bind=engine,
        autoflush=False,
        autocommit=False,
    )

    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)
    engine.dispose()


TEST_ARTICLE = {
    "title": "NEXORA Automated Testing",
    "url": "https://example.com/nexora-test",
    "source_name": "NEXORA Test",
    "author": "NEXORA",
    "description": "Testing news API.",
    "content": "Automated CRUD testing.",
    "category": "Technology",
    "language": "en",
    "published_at": "2026-12-18T10:00:00Z",
}


def test_create_news_article(client):
    response = client.post(
        "/api/v1/news",
        json=TEST_ARTICLE,
    )

    assert response.status_code == 201
    assert response.json()["title"] == TEST_ARTICLE["title"]


def test_list_news_articles(client):
    client.post("/api/v1/news", json=TEST_ARTICLE)

    response = client.get("/api/v1/news")

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_retrieve_news_article(client):
    create_response = client.post(
        "/api/v1/news",
        json=TEST_ARTICLE,
    )

    article_id = create_response.json()["id"]

    response = client.get(
        f"/api/v1/news/{article_id}"
    )

    assert response.status_code == 200
    assert response.json()["id"] == article_id


def test_duplicate_news_article(client):
    client.post("/api/v1/news", json=TEST_ARTICLE)

    response = client.post(
        "/api/v1/news",
        json=TEST_ARTICLE,
    )

    assert response.status_code == 409


def test_invalid_news_article(client):
    invalid_article = {
        "url": "https://example.com/invalid",
        "source_name": "NEXORA Test",
    }

    response = client.post(
        "/api/v1/news",
        json=invalid_article,
    )

    assert response.status_code == 422
from app.core.config import settings


def test_refresh_without_token(client):
    settings.news_refresh_token = "test-secret-token"

    response = client.post("/api/v1/news/refresh")

    assert response.status_code == 401


def test_refresh_with_invalid_token(client):
    settings.news_refresh_token = "test-secret-token"

    response = client.post(
        "/api/v1/news/refresh",
        headers={"X-Refresh-Token": "wrong-token"},
    )

    assert response.status_code == 401


def test_refresh_without_configuration(client):
    settings.news_refresh_token = ""

    response = client.post(
        "/api/v1/news/refresh",
        headers={"X-Refresh-Token": "test-token"},
    )

    assert response.status_code == 503
def test_news_statistics(client):
    client.post("/api/v1/news", json=TEST_ARTICLE)

    response = client.get("/api/v1/news/stats")

    assert response.status_code == 200

    data = response.json()

    assert data["total_articles"] == 1
    assert data["unique_sources"] == 1
    assert data["category_distribution"][0]["category"] == "Technology"
    assert data["category_distribution"][0]["count"] == 1
    assert data["source_distribution"][0]["source"] == "NEXORA Test"
    assert data["source_distribution"][0]["count"] == 1
    assert data["latest_published_at"] is not None
    assert data["latest_fetched_at"] is not None