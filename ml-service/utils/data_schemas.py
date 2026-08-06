"""
Pydantic data schemas for ML service I/O.
Defines request/response models for all endpoints.
"""

from pydantic import BaseModel, Field
from typing import Optional


# ─── Adaptive Learning ───────────────────────────────────────────────────────

class DifficultyRecommendation(BaseModel):
    recommended_difficulty: str = Field(..., description="BEGINNER | INTERMEDIATE | ADVANCED")
    confidence: float = Field(..., ge=0, le=1)
    reason: str
    current_avg_score: Optional[float] = None
    target_zone: str = "70-80%"


class RecommendedCase(BaseModel):
    case_id: str
    title: str
    category: str
    difficulty: str
    points: int
    match_score: float = Field(..., ge=0, le=1)
    reason: str


class NextCasesResponse(BaseModel):
    cases: list[RecommendedCase]
    user_difficulty: str


class SimulationCaseRecommendation(BaseModel):
    case_id: str
    title: str
    tier: int
    category: str
    estimated_time_min: int
    match_score: float = Field(..., ge=0, le=1)
    reason: str


class SimulationCasesResponse(BaseModel):
    cases: list[SimulationCaseRecommendation]
    user_difficulty: str
    highest_completed_tier: int
    weak_areas: list[str]


class LearningPathStep(BaseModel):
    step: int
    type: str  # "CASE", "QUIZ", "ARTICLE"
    item_id: str
    title: str
    reason: str
    estimated_time_min: int


class LearningPathResponse(BaseModel):
    steps: list[LearningPathStep]
    focus_areas: list[str]
    estimated_total_hours: float


class RecommendationFeedbackRequest(BaseModel):
    user_id: str
    recommendation_type: str  # "CASE", "LESSON", "PATH", "QUIZ"
    item_id: str
    rating: int = Field(..., ge=-1, le=1)  # 1 = thumbs up, -1 = thumbs down
    comment: Optional[str] = None


# ─── Performance Prediction ──────────────────────────────────────────────────

class ScorePrediction(BaseModel):
    predicted_score: float = Field(..., ge=0, le=100)
    confidence_interval: tuple[float, float]
    pass_probability: float = Field(..., ge=0, le=1)
    estimated_time_min: int
    model_version: str


class SkillDimension(BaseModel):
    name: str
    current_level: float = Field(..., ge=0, le=100)
    predicted_level: float = Field(..., ge=0, le=100)
    trend: str  # "improving", "declining", "stable"


class ExamReadiness(BaseModel):
    overall_score: float = Field(..., ge=0, le=100)
    confidence: float = Field(..., ge=0, le=1)
    skill_breakdown: list[SkillDimension]
    recommendation: str


class WeakArea(BaseModel):
    area: str
    current_level: float
    trend: str
    recommended_action: str


class WeakAreasResponse(BaseModel):
    weak_areas: list[WeakArea]
    strongest_area: str


class ForecastPoint(BaseModel):
    date: str
    predicted_score: float
    confidence: float


class ForecastResponse(BaseModel):
    forecast: list[ForecastPoint]
    trend: str  # "improving", "declining", "stable"


class BatchPredictionRequest(BaseModel):
    user_id: str
    case_ids: list[str]


class BatchPredictionResponse(BaseModel):
    predictions: list[dict]


# ─── Content Generation ──────────────────────────────────────────────────────

class GenerateQuizRequest(BaseModel):
    category: Optional[str] = None
    module: str = "ITR"  # "ITR", "GST", "BOTH"
    count: int = Field(5, ge=1, le=20)
    difficulty: str = "BEGINNER"
    use_llm: bool = False


class GeneratedQuestion(BaseModel):
    question: str
    options: list[str]
    correct_answer: int
    explanation: str
    category: str
    difficulty: str
    source: str  # "nlp-template", "llm-openai", "llm-gemini"


class GenerateQuizResponse(BaseModel):
    questions: list[GeneratedQuestion]
    source: str


class GenerateCaseRequest(BaseModel):
    base_case_id: Optional[str] = None
    module: str = "ITR"  # "ITR", "GST"
    difficulty: str = "BEGINNER"
    count: int = Field(1, ge=1, le=5)
    use_llm: bool = False


class GenerateCaseResponse(BaseModel):
    cases: list[dict]
    source: str


class GenerateExplanationRequest(BaseModel):
    user_id: str
    attempt_id: str
    mistake_index: int = 0
    use_llm: bool = False


class GenerateExplanationResponse(BaseModel):
    explanation: str
    personalized: bool
    source: str


class GenerateHintRequest(BaseModel):
    wizard_step: str
    case_id: str
    user_id: str
    current_data: dict
    use_llm: bool = False


class GenerateHintResponse(BaseModel):
    hint: str
    step: str
    source: str


class AIContentItem(BaseModel):
    id: str
    type: str
    status: str
    content: dict
    source_model: str
    quality_score: Optional[float] = None
    created_at: str


class AIContentListResponse(BaseModel):
    items: list[AIContentItem]
    total: int


class ApproveContentRequest(BaseModel):
    admin_id: str


# ─── Analytics ───────────────────────────────────────────────────────────────

class ClusterInfo(BaseModel):
    cluster_id: int
    label: str
    description: str
    user_count: int
    avg_score: float
    avg_xp: float
    characteristics: dict


class ClusterDistribution(BaseModel):
    clusters: list[ClusterInfo]
    total_users: int
    model_version: str


class AtRiskStudent(BaseModel):
    user_id: str
    name: str
    risk_score: float = Field(..., ge=0, le=1)
    risk_factors: list[str]
    last_active_days_ago: int
    recommended_action: str


class AtRiskResponse(BaseModel):
    at_risk_students: list[AtRiskStudent]
    total_checked: int


class UserClusterInfo(BaseModel):
    cluster_id: int
    cluster_label: str
    description: str
    similar_users: list[dict]
    learning_style: str


class PersonalInsight(BaseModel):
    cluster_label: str
    learning_style: str
    preferred_content_type: str
    similar_user_suggestions: list[dict]
    weekly_report: dict


class ContentEffectiveness(BaseModel):
    content_id: str
    title: str
    type: str
    engagement_score: float
    avg_score: float
    completion_rate: float


class ContentEffectivenessResponse(BaseModel):
    items: list[ContentEffectiveness]


class PlatformTrend(BaseModel):
    date: str
    avg_score: float
    active_users: int
    attempts: int


class PlatformTrendsResponse(BaseModel):
    trends: list[PlatformTrend]
    itr_avg: float
    gst_avg: float
    quiz_avg: float
