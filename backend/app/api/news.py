
import logging
import secrets
from uuid import UUID

from fastapi import APIRouter, Depends, Header, HTTPException, Query, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.services.event_service import get_event_clusters
from app.core.config import settings
from app.services.signal_service import get_live_signals
from app.core.database import get_db
from app.schemas.news_article import (
    NewsArticleCreate,
    NewsArticleResponse,
)
from app.services.news_ingestion_service import ingest_latest_news
from app.services.news_service import (
    create_article,
    get_article_by_id,
    get_articles,
    get_news_stats,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/news", tags=["News"])


@router.post(
    "",
    response_model=NewsArticleResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_news_article(
    article_data: NewsArticleCreate,
    db: Session = Depends(get_db),
):
    try:
        return create_article(db, article_data)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An article with this URL already exists.",
        )



@router.get(
    "",
    response_model=list[NewsArticleResponse],
)
def list_news_articles(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    sort: str = Query(
        default="relevance",
        pattern="^(relevance|latest|oldest)$",
    ),
    db: Session = Depends(get_db),
):
    return get_articles(
        db=db,
        skip=skip,
        limit=limit,
        sort=sort,
    )



@router.get("/stats")
def news_statistics(
    db: Session = Depends(get_db),
):
    return get_news_stats(db)
@router.get("/events")
def list_event_clusters(
    days: int = Query(default=30, ge=1, le=90),
    limit: int = Query(default=20, ge=1, le=100),
    category: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    return get_event_clusters(
        db=db,
        days=days,
        limit=limit,
        category=category,
    )
@router.get("/signals")
def list_live_signals(
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return get_live_signals(
        db=db,
        limit=limit,
    )


@router.post("/refresh")
def refresh_news(
    x_refresh_token: str = Header(default=""),
    db: Session = Depends(get_db),
):
    expected_token = settings.news_refresh_token

    if not expected_token:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="News refresh is not configured.",
        )

    if not secrets.compare_digest(
        x_refresh_token,
        expected_token,
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token.",
        )

    try:
        result = ingest_latest_news(db)

        return {
            "status": "success",
            "message": "News refresh completed.",
            **result,
        }

    except Exception:
        logger.exception("News refresh failed")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="News refresh failed.",
        )


@router.get(
    "/{article_id}",
    response_model=NewsArticleResponse,
)
def retrieve_news_article(
    article_id: UUID,
    db: Session = Depends(get_db),
):
    article = get_article_by_id(db, article_id)

    if article is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="News article not found.",
        )

    return article
