
import logging

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.services.research_service import conduct_research

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/research",
    tags=["Research"],
)


class ResearchRequest(BaseModel):
    query: str = Field(
        min_length=5,
        max_length=1000,
    )


@router.post("/ask")
def ask_research_question(
    request: ResearchRequest,
    db: Session = Depends(get_db),
):
    try:
        return conduct_research(
            db=db,
            query=request.query,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc),
        ) from exc

    except RuntimeError as exc:
        logger.exception("Research request failed")

        raise HTTPException(
            status_code=502,
            detail="Research generation is temporarily unavailable.",
        ) from exc
