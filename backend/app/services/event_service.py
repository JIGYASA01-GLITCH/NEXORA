import hashlib
import re
from collections import Counter
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import NewsArticle


STOP_WORDS = {
    "about", "after", "again", "against", "also", "among",
    "been", "before", "being", "between", "could", "does",
    "during", "each", "from", "have", "into", "just",
    "more", "most", "other", "over", "same", "some",
    "such", "than", "that", "their", "them", "then",
    "there", "these", "they", "this", "those", "through",
    "under", "very", "were", "what", "when", "where",
    "which", "while", "with", "would", "your",
    "says", "said", "report", "reports", "according",
    "latest", "new", "news", "today", "year",
    "allegedly", "technology", "technologies",
    "company", "companies", "could", "would",
}

GENERIC_TITLES = {
    "tech life",
    "the download",
    "technology",
    "latest news",
    "news",
}


def normalize_title(title: str) -> str:
    title = (title or "").lower().strip()

    # Remove recurring newsletter prefixes.
    title = re.sub(
        r"^(the download|tech life)\s*[:\-–—]?\s*",
        "",
        title,
    )

    # Remove punctuation and normalize whitespace.
    title = re.sub(r"[^a-z0-9\s]", " ", title)
    return " ".join(title.split())


def tokenize_article(article):
    normalized = normalize_title(article.title)

    if not normalized or normalized in GENERIC_TITLES:
        return set()

    return {
        word
        for word in normalized.split()
        if len(word) >= 3 and word not in STOP_WORDS
    }


def calculate_similarity(tokens_a, tokens_b):
    if not tokens_a or not tokens_b:
        return 0.0

    intersection = tokens_a.intersection(tokens_b)
    union = tokens_a.union(tokens_b)

    return len(intersection) / len(union)


def _article_date(article):
    return article.published_at or article.fetched_at


def _safe_datetime(value):
    if value is None:
        return None

    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)

    return value


def _cluster_id(articles):
    identifiers = sorted(str(article.id) for article in articles)
    raw = "|".join(identifiers)

    return hashlib.sha256(
        raw.encode("utf-8")
    ).hexdigest()[:16]


def _build_cluster(articles):
    articles = sorted(
        articles,
        key=lambda item: _safe_datetime(_article_date(item))
        or datetime.min.replace(tzinfo=timezone.utc),
        reverse=True,
    )

    sources = sorted({
        article.source_name
        for article in articles
        if article.source_name
    })

    categories = Counter(
        article.category or "Uncategorized"
        for article in articles
    )

    dates = [
        _safe_datetime(_article_date(article))
        for article in articles
        if _article_date(article)
    ]

    return {
        "id": _cluster_id(articles),
        "title": articles[0].title,
        "category": categories.most_common(1)[0][0],
        "article_count": len(articles),
        "source_count": len(sources),
        "sources": sources,
        "first_reported_at": min(dates) if dates else None,
        "last_updated_at": max(dates) if dates else None,
        "articles": [
            {
                "id": str(article.id),
                "title": article.title,
                "url": article.url,
                "source_name": article.source_name,
                "category": article.category,
                "description": article.description,
                "published_at": article.published_at,
                "relevance_score": 0,
            }
            for article in articles
        ],
    }


def get_event_clusters(
    db: Session,
    days: int = 30,
    limit: int = 20,
    category: str | None = None,
):
    cutoff = datetime.now(timezone.utc) - timedelta(days=days)

    statement = select(NewsArticle).order_by(
        NewsArticle.published_at.desc()
    )

    if category and category.lower() != "all":
        statement = statement.where(
            NewsArticle.category == category
        )

    articles = db.scalars(statement).all()

    recent_articles = []

    for article in articles:
        article_date = _safe_datetime(_article_date(article))

        if article_date is None or article_date < cutoff:
            continue

        tokens = tokenize_article(article)

        # Generic or uninformative titles cannot form events.
        if len(tokens) < 3:
            continue

        recent_articles.append(article)

    article_tokens = {
        str(article.id): tokenize_article(article)
        for article in recent_articles
    }

    clusters = []

    for article in recent_articles:
        source = (article.source_name or "").strip().lower()
        tokens = article_tokens[str(article.id)]

        best_cluster = None
        best_similarity = 0.0

        for cluster in clusters:
            anchor = cluster[0]

            # Do not count multiple articles from the same publisher
            # as independent event coverage.
            existing_sources = {
                (item.source_name or "").strip().lower()
                for item in cluster
            }

            if not source or source in existing_sources:
                continue

            anchor_tokens = article_tokens[str(anchor.id)]

            shared_terms = len(tokens.intersection(anchor_tokens))
            similarity = calculate_similarity(tokens, anchor_tokens)

            if shared_terms >= 2 and similarity >= 0.30:
                if similarity > best_similarity:
                    best_similarity = similarity
                    best_cluster = cluster

        if best_cluster is not None:
            best_cluster.append(article)
        else:
            clusters.append([article])

    # Only cross-source coverage counts as an event.
    results = [
        _build_cluster(cluster)
        for cluster in clusters
        if len(cluster) >= 2
    ]

    results.sort(
        key=lambda item: (
            item["source_count"],
            item["article_count"],
            _safe_datetime(item["last_updated_at"])
            or datetime.min.replace(tzinfo=timezone.utc),
        ),
        reverse=True,
    )

    return {
        "total_clusters": len(results),
        "days": days,
        "clusters": results[:limit],
    }