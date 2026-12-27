from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.services.trends_service import get_trends


router = APIRouter(
    prefix="/trends",
    tags=["Trends"],
)


@router.get("")
def trends(
    days: int = Query(default=7, ge=7, le=90),
    db: Session = Depends(get_db),
):
    if days not in (7, 30, 90):
        return {
            "detail": "Supported time windows are 7, 30 and 90 days."
        }

    return get_trends(db=db, days=days)
