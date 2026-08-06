"""
Tests for the performance prediction engine.
"""

import pytest
from models.performance_predictor import (
    _heuristic_prediction, compute_exam_readiness, get_weak_areas, get_forecast
)


def test_heuristic_prediction_new_user():
    """New user should get neutral prediction."""
    features = {
        'total_attempts': 0,
        'avg_score': 0,
        'avg_time_taken': 900,
        'score_slope': 0,
    }
    result = _heuristic_prediction(features)
    assert 40 <= result['predicted_score'] <= 60
    assert result['model_version'] == 'heuristic-v1'
    assert result['estimated_time_min'] >= 5


def test_heuristic_prediction_experienced_user():
    """Experienced user should get prediction based on average."""
    features = {
        'total_attempts': 15,
        'avg_score': 78,
        'avg_time_taken': 600,
        'score_slope': 1.5,
    }
    result = _heuristic_prediction(features)
    assert result['predicted_score'] > 70
    assert result['pass_probability'] > 0.5


def test_exam_readiness_returns_skills():
    """Exam readiness should return all 7 skill dimensions."""
    features = {
        'skill_income_classification': 75,
        'skill_deduction_classification': 60,
        'skill_tax_calculation': 80,
        'skill_regime_optimization': 50,
        'skill_gst_supplies': 70,
        'skill_gst_itc': 40,
        'skill_gst_reconciliation': 30,
        'total_attempts': 10,
        'score_slope': 1,
    }
    result = compute_exam_readiness.__wrapped__ if hasattr(compute_exam_readiness, '__wrapped__') else None
    # Direct test with mock
    from unittest.mock import patch
    with patch('models.performance_predictor.get_user_features', return_value=features):
        result = compute_exam_readiness('test-user')
    assert 'overall_score' in result
    assert len(result['skill_breakdown']) == 7
    assert 0 <= result['overall_score'] <= 100


def test_weak_areas_returns_top_3():
    """Weak areas should return exactly 3 items."""
    features = {
        'skill_income_classification': 80,
        'skill_deduction_classification': 70,
        'skill_tax_calculation': 60,
        'skill_regime_optimization': 50,
        'skill_gst_supplies': 40,
        'skill_gst_itc': 30,
        'skill_gst_reconciliation': 20,
        'total_attempts': 10,
        'score_slope': -1,
    }
    from unittest.mock import patch
    with patch('models.performance_predictor.get_user_features', return_value=features):
        result = get_weak_areas('test-user')
    assert len(result['weak_areas']) == 3
    assert result['strongest_area'] == 'Income Classification'


def test_forecast_returns_30_days():
    """Forecast should return 30 data points."""
    features = {
        'avg_score': 70,
        'score_slope': 1,
        'total_attempts': 10,
    }
    from unittest.mock import patch
    with patch('models.performance_predictor.get_user_features', return_value=features):
        result = get_forecast('test-user', days=30)
    assert len(result['forecast']) == 30
    assert result['trend'] in ['improving', 'declining', 'stable']
