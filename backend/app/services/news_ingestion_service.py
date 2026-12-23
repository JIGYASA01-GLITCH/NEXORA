import logging

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.intelligence.deduplication import (
    is_near_duplicate,
    normalize_url,
)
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

    all_existing = db.scalars(
        select(NewsArticle)
    ).all()

    existing_by_url = {
        normalize_url(article.url): article
        for article in all_existing
        if article.url
    }

    known_titles = [
        article.title
        for article in all_existing
        if article.title
    ]

    new_articles = []
    updated_count = 0
    duplicate_count = 0

    for article_data in articles:
        article_url = normalize_url(article_data.get("url", ""))
        title = clean_text(article_data.get("title", ""))

        if not article_url or not title:
            duplicate_count += 1
            continue

        # First check canonical URL matches.
        existing = existing_by_url.get(article_url)

        if existing is not None:
            existing.title = title[:500]
            existing.description = clean_text(
                article_data.get("description")
            )
            existing.category = classify_category(
                existing.title,
                existing.description,
            )

            known_titles.append(existing.title)
            updated_count += 1
            continue

        # Then check for highly similar headlines.
        if is_near_duplicate(title, known_titles):
            duplicate_count += 1
            continue

        article_data["title"] = title[:500]
        article_data["description"] = clean_text(
            article_data.get("description")
        )
        article_data["category"] = classify_category(
            article_data["title"],
            article_data["description"],
        )

        new_article = NewsArticle(**article_data)
        new_articles.append(new_article)

        # Prevent duplicates within the same RSS batch.
        existing_by_url[article_url] = new_article
        known_titles.append(new_article.title)

    # Clean and reclassify older records too.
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
            (
                "RSS ingestion completed: %s | "
                "Existing refreshed: %s | "
                "Near-duplicates skipped: %s"
            ),
            result,
            updated_count,
            duplicate_count,
        )

        return result

    except Exception:
        db.rollback()
        logger.exception("Database ingestion failed")
        raise