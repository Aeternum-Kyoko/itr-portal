"""
Tests for the adaptive difficulty engine.
"""

import pytest
from models.adaptive_engine import recommend_difficulty, _rule_based_difficulty


def test_new_user_gets_beginner():
    """New user with no attempts should get BEGINNER difficulty."""
    features = {
        'total_attempts': 0,
        'avg_score': 0,
        'score_slope': 0,
        'beginner_avg': 0,
        'intermediate_avg': 0,
        'advanced_avg': 0,
        'beginner_completed': 0,
        'intermediate_completed': 0,
        'advanced_completed': 0,
    }
    result = _rule_based_difficulty(features)
    assert result['recommended_difficulty'] == 'BEGINNER'
    assert result['confidence'] > 0.5


def test_high_scorer_promoted_to_intermediate():
    """User scoring 85%+ on beginner should be promoted to INTERMEDIATE."""
    features = {
        'total_attempts': 5,
        'avg_score': 87,
        'score_slope': 1,
        'beginner_avg': 88,
        'intermediate_avg': 0,
        'advanced_avg': 0,
        'beginner_completed': 5,
        'intermediate_completed': 0,
        'advanced_completed': 0,
    }
    result = _rule_based_difficulty(features)
    assert result['recommended_difficulty'] == 'INTERMEDIATE'


def test_struggling_user_stepped_down():
    """User scoring <50% with declining trend should step down."""
    features = {
        'total_attempts': 8,
        'avg_score': 40,
        'score_slope': -3,
        'beginner_avg': 50,
        'intermediate_avg': 35,
        'advanced_avg': 0,
        'beginner_completed': 3,
        'intermediate_completed': 5,
        'advanced_completed': 0,
    }
    result = _rule_based_difficulty(features)
    assert result['recommended_difficulty'] == 'BEGINNER'


def test_advanced_user_stays_advanced():
    """Advanced user with good scores should stay at ADVANCED."""
    features = {
        'total_attempts': 15,
        'avg_score': 82,
        'score_slope': 0.5,
        'beginner_avg': 90,
        'intermediate_avg': 85,
        'advanced_avg': 78,
        'beginner_completed': 5,
        'intermediate_completed': 5,
        'advanced_completed': 5,
    }
    result = _rule_based_difficulty(features)
    assert result['recommended_difficulty'] == 'ADVANCED'
