"""
Learning Analytics router.
Endpoints for student clustering, at-risk detection, and insights.
"""

from fastapi import APIRouter, HTTPException
from models.analytics_engine import (
    get_cluster_distribution, get_at_risk_students,
    get_user_cluster_info, get_personal_insights,
    get_content_effectiveness, get_platform_trends,
)
from utils.data_schemas import (
    ClusterDistribution, AtRiskResponse, UserClusterInfo,
    PersonalInsight, ContentEffectivenessResponse, PlatformTrendsResponse,
)

router = APIRouter()


@router.get("/clusters", response_model=ClusterDistribution)
async def get_clusters():
    """Get distribution of students across clusters."""
    try:
        result = get_cluster_distribution()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/at-risk", response_model=AtRiskResponse)
async def get_at_risk():
    """Get at-risk students list."""
    try:
        result = get_at_risk_students()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/user-cluster/{user_id}", response_model=UserClusterInfo)
async def get_user_cluster(user_id: str):
    """Get cluster info for a specific user."""
    try:
        result = get_user_cluster_info(user_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/insights/{user_id}", response_model=PersonalInsight)
async def get_insights(user_id: str):
    """Get personal learning insights for a user."""
    try:
        result = get_personal_insights(user_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/content-effectiveness", response_model=ContentEffectivenessResponse)
async def get_content_effectiveness_endpoint():
    """Get content effectiveness metrics (admin)."""
    try:
        result = get_content_effectiveness()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/platform-trends", response_model=PlatformTrendsResponse)
async def get_platform_trends_endpoint():
    """Get platform-wide learning trends (admin)."""
    try:
        result = get_platform_trends()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/retrain-clusters")
async def retrain_clusters():
    """Retrain clustering model (admin)."""
    try:
        from training.train_clusters import train_clusters
        train_clusters()
        return {"status": "ok", "message": "Clustering model retrained"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
