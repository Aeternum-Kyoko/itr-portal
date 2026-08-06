"""
FastAPI ML Microservice Entry Point.
Provides ML/DL endpoints for adaptive learning, performance prediction,
content generation, and learning analytics.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import settings
from database import check_connection
from routers import adaptive, prediction, content, analytics

app = FastAPI(
    title=settings.app_name,
    version=settings.model_version,
    description="ML/DL service for adaptive learning, prediction, content generation, and analytics",
)

# CORS — allow Express backend and frontend (supports comma-separated origins)
import os
_cors_origins = os.getenv("ML_CORS_ORIGINS", "http://localhost:3000,http://localhost:5000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    """Health check endpoint."""
    db_ok = check_connection()
    return {
        "status": "ok" if db_ok else "degraded",
        "service": settings.app_name,
        "version": settings.model_version,
        "database": "connected" if db_ok else "disconnected",
        "llm_provider": settings.llm_provider,
    }


@app.get("/")
async def root():
    """Root endpoint with service info."""
    return {
        "service": settings.app_name,
        "version": settings.model_version,
        "endpoints": [
            "/health",
            "/adaptive/difficulty/{user_id}",
            "/adaptive/next-cases/{user_id}",
            "/adaptive/learning-path/{user_id}",
            "/prediction/score/{user_id}/{case_id}",
            "/prediction/exam-readiness/{user_id}",
            "/prediction/weak-areas/{user_id}",
            "/prediction/forecast/{user_id}",
            "/content/generate-quiz",
            "/content/generate-case",
            "/content/generate-explanation",
            "/content/generate-hint",
            "/content/ai-generated",
            "/analytics/clusters",
            "/analytics/at-risk",
            "/analytics/user-cluster/{user_id}",
            "/analytics/insights/{user_id}",
            "/analytics/content-effectiveness",
            "/analytics/platform-trends",
        ],
    }


# Register routers
app.include_router(adaptive.router, prefix="/adaptive", tags=["Adaptive Learning"])
app.include_router(prediction.router, prefix="/prediction", tags=["Performance Prediction"])
app.include_router(content.router, prefix="/content", tags=["Content Generation"])
app.include_router(analytics.router, prefix="/analytics", tags=["Learning Analytics"])


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=settings.port,
        reload=settings.debug,
    )
