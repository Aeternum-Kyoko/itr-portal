"""
Performance Prediction router.
Endpoints for score prediction, exam readiness, weak areas, and forecasting.
"""

from fastapi import APIRouter, HTTPException
from models.performance_predictor import (
    predict_score, compute_exam_readiness, get_weak_areas, get_forecast, batch_predict
)
from utils.data_schemas import (
    ScorePrediction, ExamReadiness, WeakAreasResponse, ForecastResponse,
    BatchPredictionRequest, BatchPredictionResponse,
)

router = APIRouter()


@router.get("/score/{user_id}/{case_id}", response_model=ScorePrediction)
async def get_score_prediction(user_id: str, case_id: str):
    """Predict the score a user will achieve on a specific case."""
    try:
        result = predict_score(user_id, case_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/exam-readiness/{user_id}", response_model=ExamReadiness)
async def get_exam_readiness(user_id: str):
    """Get overall exam readiness score with skill breakdown."""
    try:
        result = compute_exam_readiness(user_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/weak-areas/{user_id}", response_model=WeakAreasResponse)
async def get_weak_areas(user_id: str):
    """Get top 3 weak areas with trends and recommendations."""
    try:
        result = get_weak_areas(user_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/forecast/{user_id}", response_model=ForecastResponse)
async def get_performance_forecast(user_id: str, days: int = 30):
    """Get 30-day performance forecast."""
    try:
        result = get_forecast(user_id, days=days)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/batch", response_model=BatchPredictionResponse)
async def get_batch_predictions(req: BatchPredictionRequest):
    """Batch predict scores for multiple cases."""
    try:
        predictions = batch_predict(req.user_id, req.case_ids)
        return {"predictions": predictions}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
