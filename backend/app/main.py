from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="AI-Powered News Intelligence & Research Platform",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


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
