
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.intelligence.ranking import calculate_relevance_score
from app.models import NewsArticle
from app.schemas.news_article import NewsArticleCreate


def create_article(db: Session, article_data: NewsArticleCreate):
    article = NewsArticle(
        **article_data.model_dump(exclude={"url"}),
        url=str(article_data.url),
    )

    db.add(article)
    db.commit()
    db.refresh(article)

    return article


def get_articles(
    db: Session,
    skip: int = 0,
    limit: int = 20,
    sort: str = "relevance",
):
    statement = select(NewsArticle)

    articles = db.scalars(statement).all()

    scored_articles = []

    for article in articles:
        score = calculate_relevance_score(article)
        article.relevance_score = score
        scored_articles.append(article)

    if sort == "latest":
        scored_articles.sort(
            key=lambda item: item.published_at.timestamp()
            if item.published_at else 0,
            reverse=True,
        )

    elif sort == "oldest":
        scored_articles.sort(
            key=lambda item: item.published_at.timestamp()
            if item.published_at else 0,
        )

    else:
        scored_articles.sort(
            key=lambda item: (
                item.relevance_score,
                item.published_at.timestamp()
                if item.published_at else 0,
            ),
            reverse=True,
        )

    return scored_articles[skip:skip + limit]


def get_article_by_id(db: Session, article_id):
    return db.get(NewsArticle, article_id)


def get_news_stats(db: Session):
    total_articles = db.scalar(
        select(func.count()).select_from(NewsArticle)
    ) or 0

    unique_sources = db.scalar(
        select(func.count(func.distinct(NewsArticle.source_name)))
    ) or 0

    category_query = (
        select(
            func.coalesce(
                NewsArticle.category, "Uncategorized"
            ).label("category"),
            func.count().label("count"),
        )
        .group_by(NewsArticle.category)
        .order_by(func.count().desc())
    )

    source_query = (
        select(
            NewsArticle.source_name.label("source"),
            func.count().label("count"),
        )
        .group_by(NewsArticle.source_name)
        .order_by(func.count().desc())
    )

    categories = [
        {"category": row.category, "count": row.count}
        for row in db.execute(category_query)
    ]

    sources = [
        {"source": row.source, "count": row.count}
        for row in db.execute(source_query)
    ]

    latest_published_at = db.scalar(
        select(func.max(NewsArticle.published_at))
    )

    latest_fetched_at = db.scalar(
        select(func.max(NewsArticle.fetched_at))
    )

    return {
        "total_articles": total_articles,
        "unique_sources": unique_sources,
        "category_distribution": categories,
        "source_distribution": sources,
        "latest_published_at": latest_published_at,
        "latest_fetched_at": latest_fetched_at,
    }
