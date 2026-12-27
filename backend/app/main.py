from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from app.api.trends import router as trends_router
from app.api.news import router as news_router
from app.api.research import router as research_router
from app.api.knowledge_graph import router as knowledge_graph_router
from app.core.config import settings
from app.core.database import engine


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="AI-Powered News Intelligence & Research Platform",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://nexora-three-inky.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(news_router, prefix="/api/v1")
app.include_router(research_router, prefix="/api/v1")
app.include_router(knowledge_graph_router, prefix="/api/v1")
app.include_router(trends_router, prefix="/api/v1")

@app.get("/")
async def root():
    return {
        "message": "Welcome to NEXORA",
        "platform": "AI-Powered News Intelligence & Research Platform",
        "version": settings.app_version,
    }


@app.get("/api/v1/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "NEXORA API",
        "version": settings.app_version,
    }


@app.get("/api/v1/health/database")
def database_health_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "connected",
            "service": "NEXORA PostgreSQL",
        }

    except SQLAlchemyError:
        raise HTTPException(
            status_code=503,
            detail={
                "status": "unhealthy",
                "database": "disconnected",
            },
        )
