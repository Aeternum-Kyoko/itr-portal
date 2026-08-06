"""
Performance Prediction Engine.
Multi-task neural network (PyTorch) for predicting:
- Expected score on a case
- Pass/fail probability
- Estimated completion time
- Topic difficulty levels
"""

import os
import torch
import torch.nn as nn
import numpy as np
import joblib
from pathlib import Path
from typing import Optional
from config import settings
from utils.feature_engineering import get_user_features, get_feature_vector

MODEL_PATH = Path(settings.model_dir) / "performance_predictor.pt"
SCALER_PATH = Path(settings.model_dir) / "predictor_scaler.pkl"

INPUT_DIM = 25
HIDDEN_DIM = 128
NUM_SKILLS = 7

_model = None
_scaler = None
_device = torch.device("cuda" if torch.cuda.is_available() else "cpu")


class MultiTaskNN(nn.Module):
    """
    Multi-task neural network with shared layers and 4 task heads:
    1. Score prediction (regression, 0-100)
    2. Pass/fail classification (2-class)
    3. Time prediction (regression, seconds)
    4. Topic difficulty prediction (7 binary, 0-100 each)
    """

    def __init__(self, input_dim: int = INPUT_DIM, hidden_dim: int = HIDDEN_DIM):
        super().__init__()

        # Shared layers
        self.shared = nn.Sequential(
            nn.Linear(input_dim, hidden_dim),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.ReLU(),
            nn.Dropout(0.2),
        )

        # Task 1: Score prediction
        self.score_head = nn.Sequential(
            nn.Linear(hidden_dim // 2, 32),
            nn.ReLU(),
            nn.Linear(32, 1),
        )

        # Task 2: Pass/fail
        self.pass_head = nn.Sequential(
            nn.Linear(hidden_dim // 2, 32),
            nn.ReLU(),
            nn.Linear(32, 2),
        )

        # Task 3: Time prediction
        self.time_head = nn.Sequential(
            nn.Linear(hidden_dim // 2, 32),
            nn.ReLU(),
            nn.Linear(32, 1),
        )

        # Task 4: Topic difficulty (7 skill areas)
        self.topic_head = nn.Sequential(
            nn.Linear(hidden_dim // 2, 32),
            nn.ReLU(),
            nn.Linear(32, NUM_SKILLS),
        )

    def forward(self, x):
        shared = self.shared(x)
        score = torch.sigmoid(self.score_head(shared)) * 100  # 0-100
        pass_logits = self.pass_head(shared)
        time = torch.relu(self.time_head(shared))  # seconds, non-negative
        topics = torch.sigmoid(self.topic_head(shared)) * 100  # 0-100 each
        return score, pass_logits, time, topics


def _load_model():
    """Load the trained model if available."""
    global _model, _scaler
    if MODEL_PATH.exists():
        _model = MultiTaskNN().to(_device)
        _model.load_state_dict(torch.load(str(MODEL_PATH), map_location=_device))
        _model.eval()
    else:
        _model = None

    if SCALER_PATH.exists():
        _scaler = joblib.load(str(SCALER_PATH))
    else:
        _scaler = None


def _ensure_loaded():
    """Ensure model is loaded."""
    if _model is None and MODEL_PATH.exists():
        _load_model()


def predict_score(user_id: str, case_id: str) -> dict:
    """
    Predict the score a user will achieve on a specific case.
    Falls back to heuristic if model not trained.
    """
    features = get_user_features(user_id)

    _ensure_loaded()
    if _model is not None and _scaler is not None and features['total_attempts'] >= 3:
        try:
            vec = get_feature_vector(features).reshape(1, -1)
            vec_scaled = _scaler.transform(vec)
            x = torch.FloatTensor(vec_scaled).to(_device)

            with torch.no_grad():
                score, pass_logits, time_pred, topics = _model(x)

            predicted_score = float(score.item())
            pass_prob = float(torch.softmax(pass_logits, dim=1)[0, 1].item())
            time_min = int(time_pred.item() / 60)

            # Confidence interval (±10% for model, ±20% for heuristic)
            confidence = 0.8 if features['total_attempts'] >= 10 else 0.6
            margin = predicted_score * (1 - confidence) * 0.5
            ci = (max(0, predicted_score - margin), min(100, predicted_score + margin))

            return {
                'predicted_score': round(predicted_score, 1),
                'confidence_interval': (round(ci[0], 1), round(ci[1], 1)),
                'pass_probability': round(pass_prob, 3),
                'estimated_time_min': max(5, time_min),
                'model_version': settings.model_version,
            }
        except Exception:
            pass

    # Heuristic fallback
    return _heuristic_prediction(features)


def _heuristic_prediction(features: dict) -> dict:
    """Rule-based score prediction when model not available."""
    avg = features['avg_score']
    total = features['total_attempts']

    if total == 0:
        predicted = 50  # Neutral prediction for new users
    elif total < 5:
        # Less data → wider confidence interval
        predicted = avg * 0.7 + 50 * 0.3  # Regress toward 50
    else:
        predicted = avg

    # Adjust for trend
    slope = features.get('score_slope', 0)
    predicted += slope * 2  # Add trend adjustment
    predicted = max(0, min(100, predicted))

    margin = 15 if total >= 10 else 25
    ci = (max(0, predicted - margin), min(100, predicted + margin))

    pass_prob = predicted / 100

    # Time estimate
    avg_time = features.get('avg_time_taken', 900)  # default 15 min
    time_min = max(5, int(avg_time / 60))

    return {
        'predicted_score': round(predicted, 1),
        'confidence_interval': (round(ci[0], 1), round(ci[1], 1)),
        'pass_probability': round(pass_prob, 3),
        'estimated_time_min': time_min,
        'model_version': 'heuristic-v1',
    }


def compute_exam_readiness(user_id: str) -> dict:
    """
    Compute overall exam readiness score (0-100) with skill breakdown.
    """
    features = get_user_features(user_id)

    skill_dims = {
        'Income Classification': features.get('skill_income_classification', 0),
        'Deduction Classification': features.get('skill_deduction_classification', 0),
        'Tax Calculation': features.get('skill_tax_calculation', 0),
        'Regime Optimization': features.get('skill_regime_optimization', 0),
        'GST Supplies': features.get('skill_gst_supplies', 0),
        'GST ITC': features.get('skill_gst_itc', 0),
        'GST Reconciliation': features.get('skill_gst_reconciliation', 0),
    }

    # Compute trend for each skill
    skill_breakdown = []
    for name, level in skill_dims.items():
        trend = 'stable'
        if level > 70:
            trend = 'improving'
        elif level < 40 and features.get('total_attempts', 0) > 5:
            trend = 'declining'

        # Predicted level (slightly adjusted by overall trend)
        predicted = level + features.get('score_slope', 0) * 3
        predicted = max(0, min(100, predicted))

        skill_breakdown.append({
            'name': name,
            'current_level': round(level, 1),
            'predicted_level': round(predicted, 1),
            'trend': trend,
        })

    # Overall readiness = weighted average
    weights = {
        'Income Classification': 0.15,
        'Deduction Classification': 0.15,
        'Tax Calculation': 0.20,
        'Regime Optimization': 0.10,
        'GST Supplies': 0.10,
        'GST ITC': 0.15,
        'GST Reconciliation': 0.15,
    }

    overall = sum(skill_dims[k] * weights[k] for k in skill_dims)

    # Adjust for experience
    total_attempts = features.get('total_attempts', 0)
    if total_attempts < 5:
        overall *= 0.7  # Penalize for lack of experience
    elif total_attempts < 10:
        overall *= 0.85

    overall = max(0, min(100, overall))

    # Confidence based on data availability
    confidence = min(0.95, 0.3 + total_attempts * 0.05)

    # Recommendation
    if overall >= 80:
        recommendation = "Excellent! You're well-prepared. Focus on advanced cases and time optimization."
    elif overall >= 60:
        recommendation = "Good progress. Focus on your weak areas to reach exam-ready level."
    elif overall >= 40:
        recommendation = "Building foundation. Complete more practice cases in your weak areas."
    else:
        recommendation = "Early stage. Focus on beginner cases and foundational articles."

    return {
        'overall_score': round(overall, 1),
        'confidence': round(confidence, 2),
        'skill_breakdown': skill_breakdown,
        'recommendation': recommendation,
    }


def get_weak_areas(user_id: str) -> dict:
    """Identify top 3 weak areas with trends and recommendations."""
    features = get_user_features(user_id)

    skill_dims = {
        'Income Classification': features.get('skill_income_classification', 0),
        'Deduction Classification': features.get('skill_deduction_classification', 0),
        'Tax Calculation': features.get('skill_tax_calculation', 0),
        'Regime Optimization': features.get('skill_regime_optimization', 0),
        'GST Supplies': features.get('skill_gst_supplies', 0),
        'GST ITC': features.get('skill_gst_itc', 0),
        'GST Reconciliation': features.get('skill_gst_reconciliation', 0),
    }

    sorted_skills = sorted(skill_dims.items(), key=lambda x: x[1])

    weak_areas = []
    for name, level in sorted_skills[:3]:
        trend = 'stable'
        if level < 40 and features.get('total_attempts', 0) > 5:
            trend = 'declining'
        elif level > 60:
            trend = 'improving'

        # Recommended action
        if 'GST' in name:
            action = f"Review GST articles on {name.replace('GST ', '')} and complete 2 practice cases"
        elif 'Deduction' in name:
            action = "Read 'Section 80C Guide' and practice deduction classification cases"
        elif 'Tax Calculation' in name:
            action = "Review tax slab calculations and practice with regime comparison cases"
        elif 'Regime' in name:
            action = "Read 'Old vs New Regime' article and practice regime selection"
        else:
            action = f"Complete 3 practice cases focusing on {name.lower()}"

        weak_areas.append({
            'area': name,
            'current_level': round(level, 1),
            'trend': trend,
            'recommended_action': action,
        })

    strongest = sorted_skills[-1][0] if sorted_skills else 'N/A'

    return {
        'weak_areas': weak_areas,
        'strongest_area': strongest,
    }


def get_forecast(user_id: str, days: int = 30) -> dict:
    """Generate 30-day performance forecast."""
    features = get_user_features(user_id)

    current_score = features.get('avg_score', 50)
    slope = features.get('score_slope', 0)
    total = features.get('total_attempts', 0)

    forecast = []
    from datetime import datetime, timedelta

    today = datetime.now()
    for d in range(days):
        date = today + timedelta(days=d)
        # Project score with diminishing returns on improvement
        projected = current_score + slope * min(d, 15) * (1 - d / (days * 2))
        projected = max(0, min(100, projected))

        # Confidence decreases over time
        confidence = max(0.3, 0.8 - d / (days * 1.5))

        forecast.append({
            'date': date.strftime('%Y-%m-%d'),
            'predicted_score': round(projected, 1),
            'confidence': round(confidence, 2),
        })

    # Overall trend
    if slope > 1:
        trend = 'improving'
    elif slope < -1:
        trend = 'declining'
    else:
        trend = 'stable'

    return {
        'forecast': forecast,
        'trend': trend,
    }


def batch_predict(user_id: str, case_ids: list) -> list:
    """Batch predict scores for multiple cases."""
    results = []
    for case_id in case_ids:
        pred = predict_score(user_id, case_id)
        results.append({
            'case_id': case_id,
            **pred,
        })
    return results
