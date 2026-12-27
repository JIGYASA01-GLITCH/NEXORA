from collections import Counter, defaultdict
from datetime import date, datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import NewsArticle


def _article_datetime(article):
    value = article.published_at or article.fetched_at

    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)

    return value.astimezone(timezone.utc)


def get_trends(db: Session, days: int = 7):
    now = datetime.now(timezone.utc)
    today = now.date()
    start_date = today - timedelta(days=days - 1)

    articles = db.scalars(
        select(NewsArticle)
        .order_by(NewsArticle.fetched_at.desc())
        .limit(10000)
    ).all()

    granularity = "week" if days == 90 else "day"

    activity = defaultdict(Counter)
    category_totals = Counter()
    total_articles = 0

    for article in articles:
        published = _article_datetime(article)
        article_date = published.date()

        if article_date < start_date or article_date > today:
            continue

        category = (article.category or "Uncategorized").strip()
        if not category:
            category = "Uncategorized"

        if granularity == "week":
            bucket_date = article_date - timedelta(
                days=article_date.weekday()
            )
        else:
            bucket_date = article_date

        activity[bucket_date][category] += 1
        category_totals[category] += 1
        total_articles += 1

    top_categories = [
        category
        for category, _ in category_totals.most_common(4)
    ]

    if not top_categories:
        top_categories = ["Uncategorized"]

    if granularity == "day":
        bucket_dates = [
            start_date + timedelta(days=offset)
            for offset in range(days)
        ]
    else:
        first_week = start_date - timedelta(days=start_date.weekday())
        bucket_dates = []

        current = first_week
        while current <= today:
            bucket_dates.append(current)
            current += timedelta(days=7)

    series = []

    for bucket_date in bucket_dates:
        row = {
            "date": bucket_date.isoformat(),
            "label": bucket_date.strftime("%d %b"),
        }

        for category in top_categories:
            row[category] = activity[bucket_date].get(category, 0)

        row["total"] = sum(
            activity[bucket_date].values()
        )

        series.append(row)

    leading_category = (
        category_totals.most_common(1)[0][0]
        if category_totals
        else None
    )

    return {
        "analysis": {
            "days": days,
            "granularity": granularity,
            "total_articles": total_articles,
            "categories_tracked": len(category_totals),
            "leading_category": leading_category,
            "date_from": start_date.isoformat(),
            "date_to": today.isoformat(),
        },
        "categories": [
            {
                "name": category,
                "article_count": count,
            }
            for category, count in category_totals.most_common(10)
        ],
        "series": series,
    }
