from sqlalchemy import select
from sqlalchemy.orm import Session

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
):
    statement = (
        select(NewsArticle)
        .order_by(NewsArticle.published_at.desc().nullslast())
        .offset(skip)
        .limit(limit)
    )

    return db.scalars(statement).all()


def get_article_by_id(db: Session, article_id):
    return db.get(NewsArticle, article_id)
