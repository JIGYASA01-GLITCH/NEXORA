from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.services.knowledge_graph_service import get_knowledge_graph


router = APIRouter(
    prefix="/knowledge-graph",
    tags=["Knowledge Graph"],
)


@router.get("")
def knowledge_graph(
    days: int = Query(default=30, ge=1, le=90),
    limit: int = Query(default=500, ge=10, le=1000),
    min_mentions: int = Query(default=1, ge=1, le=20),
    db: Session = Depends(get_db),
):
    return get_knowledge_graph(
        db=db,
        days=days,
        limit=limit,
        min_mentions=min_mentions,
    )