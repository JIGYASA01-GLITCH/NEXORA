
import logging

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import NewsArticle
from app.services.news_ingestion import (
    clean_text,
    classify_category,
    fetch_all_feeds,
)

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

    existing_articles = db.scalars(
        select(NewsArticle).where(
            NewsArticle.url.in_(urls)
        )
    ).all()

    existing_by_url = {
        article.url: article
        for article in existing_articles
    }

    new_articles = []
    updated_count = 0

    for article_data in articles:
        existing = existing_by_url.get(article_data["url"])

        if existing is None:
            new_articles.append(
                NewsArticle(**article_data)
            )
            continue

        # Refresh existing article content and classification.
        existing.title = article_data["title"]
        existing.description = article_data["description"]
        existing.category = article_data["category"]

        updated_count += 1

    # Clean and reclassify older records too.
    all_existing = db.scalars(
        select(NewsArticle)
    ).all()

    for article in all_existing:
        cleaned_title = clean_text(article.title)
        cleaned_description = clean_text(article.description)

        if cleaned_title:
            article.title = cleaned_title[:500]

        article.description = cleaned_description

        article.category = classify_category(
            article.title,
            article.description,
        )

    try:
        db.add_all(new_articles)
        db.commit()

        result = {
            "fetched": len(articles),
            "inserted": len(new_articles),
            "skipped": len(articles) - len(new_articles),
        }

        logger.info(
            "RSS ingestion completed: %s | Existing articles refreshed: %s",
            result,
            updated_count,
        )

        return result

    except Exception:
        db.rollback()
        logger.exception("Database ingestion failed")
        raise
