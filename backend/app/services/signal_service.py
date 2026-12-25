import re
from collections import defaultdict
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import NewsArticle


STOP_WORDS = {
    "the", "and", "you", "can", "your", "our", "their",
    "this", "that", "these", "those", "with", "from",
    "into", "over", "under", "after", "before", "between",
    "about", "amid", "also", "been", "being", "were",
    "was", "are", "is", "has", "have", "had", "will",
    "would", "could", "should", "they", "them", "there",
    "where", "when", "what", "which", "who", "why", "how",
    "its", "not", "but", "for", "all", "any", "more",
    "most", "some", "many", "much", "only", "other",
    "another", "very", "just", "here", "than", "then",
    "said", "says", "report", "reports", "latest",
    "today", "yesterday", "first", "new", "year",
    "company", "companies", "data", "country", "countries",
    "agents", "make", "made", "being",
}

GENERIC_PHRASES = {
    "technology",
    "artificial intelligence",
    "machine learning",
    "social media",
    "united states",
    "united kingdom",
    "breaking news",
}

def _article_datetime(article):
    value = article.published_at or article.fetched_at

    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)

    return value.astimezone(timezone.utc)


def _extract_phrases(article):
    # Titles provide stronger topic signals than long descriptions.
    text = article.title or ""
    words = re.findall(r"[a-z][a-z0-9-]{2,}", text.lower())

    phrases = set()

    for size in (2, 3):
        for index in range(len(words) - size + 1):
            phrase_words = words[index:index + size]

            # Reject phrases containing generic words.
            if any(word in STOP_WORDS for word in phrase_words):
                continue

            phrase = " ".join(phrase_words)

            if phrase not in GENERIC_PHRASES:
                phrases.add(phrase)

    return phrases


def _calculate_score(
    article_count,
    source_count,
    current_count,
    previous_count,
):
    volume_score = min(article_count / 5, 1) * 30
    diversity_score = min(source_count / 4, 1) * 30

    if previous_count == 0:
        growth_score = 40 if current_count >= 2 else 20
    else:
        growth_ratio = (
            current_count - previous_count
        ) / previous_count

        growth_score = min(
            max(growth_ratio, 0) / 2,
            1,
        ) * 40

    return round(volume_score + diversity_score + growth_score)


def get_live_signals(db: Session, limit: int = 20):
    now = datetime.now(timezone.utc)
    current_start = now - timedelta(hours=24)
    previous_start = now - timedelta(hours=48)

    statement = select(NewsArticle).where(
        NewsArticle.published_at >= previous_start
    )

    articles = db.scalars(statement).all()

    # Include older fetched articles only when publication date is absent.
    missing_date_articles = db.scalars(
        select(NewsArticle).where(
            NewsArticle.published_at.is_(None),
            NewsArticle.fetched_at >= previous_start,
        )
    ).all()

    articles.extend(missing_date_articles)

    topic_data = defaultdict(
        lambda: {
            "articles": [],
            "current_count": 0,
            "previous_count": 0,
            "sources": set(),
        }
    )

    seen_ids = set()

    for article in articles:
        if article.id in seen_ids:
            continue

        seen_ids.add(article.id)
        published_at = _article_datetime(article)

        if published_at < previous_start:
            continue

        period = (
            "current"
            if published_at >= current_start
            else "previous"
        )

        for phrase in _extract_phrases(article):
            item = topic_data[phrase]

            item["articles"].append(article)
            item["sources"].add(article.source_name)

            if period == "current":
                item["current_count"] += 1
            else:
                item["previous_count"] += 1

    signals = []

    for phrase, item in topic_data.items():
        article_list = item["articles"]
        source_count = len(item["sources"])
        article_count = len(article_list)
        current_count = item["current_count"]
        previous_count = item["previous_count"]

        # Ignore weak topics and single-source repetition.
        if article_count < 2 or source_count < 2:
            continue

        score = _calculate_score(
            article_count,
            source_count,
            current_count,
            previous_count,
        )

        if score < 20:
            continue

        if previous_count == 0:
            momentum = None
            momentum_label = "New coverage"
        else:
            momentum = round(
                (
                    (current_count - previous_count)
                    / previous_count
                ) * 100,
                1,
            )
            momentum_label = (
                f"{momentum:+.1f}%"
            )

        level = (
            "High" if score >= 70
            else "Medium" if score >= 40
            else "Low"
        )

        evidence = sorted(
            article_list,
            key=_article_datetime,
            reverse=True,
        )[:5]

        signals.append({
            "id": re.sub(r"[^a-z0-9]+", "-", phrase).strip("-"),
            "title": phrase.title(),
            "category": max(
                (
                    article.category or "Uncategorized"
                    for article in article_list
                ),
                key=lambda category: sum(
                    1 for article in article_list
                    if (article.category or "Uncategorized") == category
                ),
            ),
            "score": score,
            "level": level,
            "article_count": article_count,
            "source_count": source_count,
            "sources": sorted(item["sources"]),
            "current_mentions": current_count,
            "previous_mentions": previous_count,
            "momentum": momentum,
            "momentum_label": momentum_label,
            "description": (
                f"Detected across {article_count} articles "
                f"from {source_count} independent sources "
                f"within the last 48 hours."
            ),
            "articles": [
                {
                    "title": article.title,
                    "url": article.url,
                    "source_name": article.source_name,
                    "published_at": _article_datetime(article),
                }
                for article in evidence
            ],
        })

    signals.sort(
        key=lambda item: (
            item["score"],
            item["article_count"],
            item["source_count"],
        ),
        reverse=True,
    )

    return {
        "total_signals": len(signals),
        "analysis_window_hours": 48,
        "comparison_window_hours": 24,
        "signals": signals[:limit],
    }