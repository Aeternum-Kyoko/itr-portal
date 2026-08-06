"""
Tests for the analytics engine.
"""

import pytest
import numpy as np
import pandas as pd
from models.analytics_engine import _heuristic_cluster, _compute_risk_score, _identify_risk_factors


def test_heuristic_cluster_beginner():
    """User with no attempts should be clustered as beginner (0)."""
    df = pd.DataFrame([{
        'user_id': 'test1',
        'avg_score': 0,
        'total_attempts': 0,
        'itr_avg': 0,
        'gst_avg': 0,
        'streak_days': 0,
        'last_active_days_ago': 1,
        'xp': 0,
    }])
    labels = _heuristic_cluster(df)
    assert labels[0] == 0  # Beginner


def test_heuristic_cluster_power_user():
    """High-performing active user should be power user (6)."""
    df = pd.DataFrame([{
        'user_id': 'test2',
        'avg_score': 85,
        'total_attempts': 15,
        'itr_avg': 85,
        'gst_avg': 85,
        'streak_days': 10,
        'last_active_days_ago': 1,
        'xp': 5000,
    }])
    labels = _heuristic_cluster(df)
    assert labels[0] == 6  # Power user


def test_heuristic_cluster_at_risk():
    """Inactive user with past attempts should be at-risk (5)."""
    df = pd.DataFrame([{
        'user_id': 'test3',
        'avg_score': 60,
        'total_attempts': 5,
        'itr_avg': 60,
        'gst_avg': 60,
        'streak_days': 0,
        'last_active_days_ago': 20,
        'xp': 1000,
    }])
    labels = _heuristic_cluster(df)
    assert labels[0] == 5  # At-risk


def test_risk_score_inactivity():
    """User inactive for 20 days should have high risk score."""
    row = pd.Series({
        'last_active_days_ago': 20,
        'score_slope': 0,
        'abandonment_rate': 0,
        'cases_per_week': 1,
        'total_attempts': 10,
        'quiz_accuracy': 70,
        'quiz_total': 10,
    })
    score = _compute_risk_score(row)
    assert score > 0.3  # Should be flagged


def test_risk_score_active_user():
    """Active user with improving scores should have low risk."""
    row = pd.Series({
        'last_active_days_ago': 1,
        'score_slope': 2,
        'abandonment_rate': 0.1,
        'cases_per_week': 3,
        'total_attempts': 20,
        'quiz_accuracy': 80,
        'quiz_total': 30,
    })
    score = _compute_risk_score(row)
    assert score < 0.2  # Should not be flagged


def test_identify_risk_factors():
    """Should identify specific risk factors."""
    row = pd.Series({
        'last_active_days_ago': 15,
        'score_slope': -3,
        'abandonment_rate': 0.6,
        'cases_per_week': 0.3,
        'total_attempts': 10,
        'quiz_accuracy': 30,
        'quiz_total': 15,
    })
    factors = _identify_risk_factors(row)
    assert len(factors) > 0
    assert any('Inactive' in f for f in factors)
    assert any('declining' in f.lower() for f in factors)
