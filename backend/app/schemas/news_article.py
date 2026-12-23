import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, HttpUrl


class NewsArticleCreate(BaseModel):
    title: str = Field(min_length=1, max_length=500)
    url: HttpUrl
    source_name: str = Field(min_length=1, max_length=150)

    author: str | None = None
    description: str | None = None
    content: str | None = None

    category: str | None = None
    language: str = "en"
    published_at: datetime | None = None


class NewsArticleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    url: str
    source_name: str

    author: str | None
    description: str | None
    content: str | None

    category: str | None
    language: str
    published_at: datetime | None

    fetched_at: datetime
    created_at: datetime
    updated_at: datetime

    relevance_score: int = 0
