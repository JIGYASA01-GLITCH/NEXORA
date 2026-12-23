
import re
from datetime import datetime, timezone

# Deterministic ranking signals. These are heuristic weights,
# not predictions from a trained machine-learning model.

HIGH_IMPACT_TERMS = {
    "launch", "launched", "breakthrough", "announces", "announced",
    "acquisition", "acquires", "funding", "raises", "security",
    "breach", "vulnerability", "research", "innovation",
    "regulation", "lawsuit", "partnership", "investment",
}

AI_TERMS = {
    "artificial intelligence", "machine learning", "generative ai",
    "large language model", "llm", "neural network", "ai model",
    "ai agent", "robotics",
}


def _normalize(value: str | None) -> str:
    if not value:
        return ""
    return re.sub(r"\s+", " ", value.lower()).strip()


def calculate_relevance_score(article) -> int:
    """
    Calculate a deterministic 0-100 relevance score.

    Signals:
    - Recency: maximum 40 points
    - Title quality and impact terms: maximum 25 points
    - Description completeness: maximum 15 points
    - Topic-specific signals: maximum 20 points
    """

    title = _normalize(article.title)
    description = _normalize(article.description)
    category = _normalize(article.category)

    score = 0

    # Recency score: newer articles receive more points.
    published_at = article.published_at

    if published_at:
        if published_at.tzinfo is None:
            published_at = published_at.replace(tzinfo=timezone.utc)

        age_hours = max(
            0,
            (datetime.now(timezone.utc) - published_at).total_seconds()
            / 3600,
        )

        if age_hours <= 6:
            score += 40
        elif age_hours <= 24:
            score += 34
        elif age_hours <= 72:
            score += 26
        elif age_hours <= 168:
            score += 16
        elif age_hours <= 720:
            score += 8

    # Title quality.
    if len(title) >= 35:
        score += 10
    elif len(title) >= 15:
        score += 6

    if any(term in title for term in HIGH_IMPACT_TERMS):
        score += 15

    # Description completeness.
    if len(description) >= 300:
        score += 15
    elif len(description) >= 150:
        score += 11
    elif len(description) >= 60:
        score += 7
    elif description:
        score += 3

    # Topic-specific signals.
    combined_text = f"{title} {description}"

    if any(term in combined_text for term in AI_TERMS):
        score += 12

    if category in {
        "cybersecurity",
        "ai & machine learning",
        "science",
        "business",
        "startups",
    }:
        score += 8

    return min(score, 100)
