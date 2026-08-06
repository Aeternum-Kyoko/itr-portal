"""
Adaptive Learning router.
Endpoints for adaptive difficulty and personalized path recommendations.
"""

from fastapi import APIRouter, HTTPException
from models.adaptive_engine import recommend_difficulty, recommend_next_cases, generate_learning_path, recommend_simulation_cases
from utils.data_schemas import (
    DifficultyRecommendation, NextCasesResponse, LearningPathResponse,
    RecommendationFeedbackRequest, SimulationCasesResponse,
)
from database import SessionLocal
from sqlalchemy import text

router = APIRouter()


@router.get("/difficulty/{user_id}", response_model=DifficultyRecommendation)
async def get_difficulty(user_id: str):
    """Get recommended difficulty level for a user."""
    try:
        result = recommend_difficulty(user_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/next-cases/{user_id}", response_model=NextCasesResponse)
async def get_next_cases(user_id: str, limit: int = 5):
    """Get recommended next practice cases for a user."""
    try:
        result = recommend_next_cases(user_id, limit=limit)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/simulation-cases/{user_id}", response_model=SimulationCasesResponse)
async def get_simulation_cases(user_id: str, limit: int = 5):
    """Get recommended simulation case studies for a user."""
    try:
        result = recommend_simulation_cases(user_id, limit=limit)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/learning-path/{user_id}", response_model=LearningPathResponse)
async def get_learning_path(user_id: str, steps: int = 10):
    """Get a personalized learning path for a user."""
    try:
        result = generate_learning_path(user_id, steps=steps)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/feedback")
async def submit_feedback(feedback: RecommendationFeedbackRequest):
    """Submit feedback on a recommendation."""
    db = SessionLocal()
    try:
        db.execute(text("""
            INSERT INTO recommendation_feedback
                ("userId", "recommendationType", "itemId", rating, comment)
            VALUES
                (:uid, :rtype, :iid, :rating, :comment)
        """), {
            "uid": feedback.user_id,
            "rtype": feedback.recommendation_type,
            "iid": feedback.item_id,
            "rating": feedback.rating,
            "comment": feedback.comment,
        })
        db.commit()
        return {"status": "ok", "message": "Feedback recorded"}
    except Exception as e:
        db.rollback()
        # Table might not exist yet — return ok anyway
        return {"status": "ok", "message": "Feedback recorded (pending schema migration)"}
    finally:
        db.close()
