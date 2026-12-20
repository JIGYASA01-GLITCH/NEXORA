
import logging

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import NewsArticle
from app.services.news_ingestion import fetch_all_feeds

logger = logging.getLogger(__name__)


def ingest_latest_news(db: Session):
    articles = fetch_all_feeds()

    if not articles:
        return {
            "fetched": 0,
            "inserted": 0,
            "skipped": 0,
        }

    urls = [article["url"] for article in articles]

    existing_urls = set(
        db.scalars(
            select(NewsArticle.url).where(
                NewsArticle.url.in_(urls)
            )
        ).all()
    )

    new_articles = [
        NewsArticle(**article)
        for article in articles
        if article["url"] not in existing_urls
    ]

    try:
        db.add_all(new_articles)
        db.commit()

        result = {
            "fetched": len(articles),
            "inserted": len(new_articles),
            "skipped": len(articles) - len(new_articles),
        }

        logger.info("RSS ingestion completed: %s", result)

        return result

    except Exception:
        db.rollback()
        logger.exception("Database ingestion failed")
        raise
