"""
Adaptive Difficulty Engine.
Hybrid rule-based + ML (Gradient Boosting Classifier) for recommending
appropriate difficulty levels and personalized learning paths.
"""

import os
import joblib
import numpy as np
from pathlib import Path
from typing import Optional
from config import settings
from utils.feature_engineering import get_user_features, get_feature_vector, extract_user_features_df

DIFFICULTIES = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED']
DIFFICULTY_ORDER = {d: i for i, d in enumerate(DIFFICULTIES)}

MODEL_PATH = Path(settings.model_dir) / "adaptive_difficulty.pkl"
SCALER_PATH = Path(settings.model_dir) / "adaptive_scaler.pkl"

_model = None
_scaler = None


def _load_model():
    """Load the trained model if available."""
    global _model, _scaler
    if MODEL_PATH.exists() and SCALER_PATH.exists():
        _model = joblib.load(str(MODEL_PATH))
        _scaler = joblib.load(str(SCALER_PATH))
    else:
        _model = None
        _scaler = None


def _ensure_loaded():
    """Ensure model is loaded."""
    if _model is None and MODEL_PATH.exists():
        _load_model()


def recommend_difficulty(user_id: str) -> dict:
    """
    Recommend difficulty level for a user.
    Uses ML model if available, falls back to rule-based.
    """
    features = get_user_features(user_id)

    # Rule-based fallback (always computed for comparison)
    rule_result = _rule_based_difficulty(features)

    # Try ML model
    _ensure_loaded()
    if _model is not None and _scaler is not None and features['total_attempts'] >= 3:
        try:
            vec = get_feature_vector(features).reshape(1, -1)
            vec_scaled = _scaler.transform(vec)
            prediction = _model.predict(vec_scaled)[0]
            probabilities = _model.predict_proba(vec_scaled)[0]
            confidence = float(max(probabilities))

            # Blend with rule-based for smooth transitions
            rule_idx = DIFFICULTY_ORDER.get(rule_result['recommended_difficulty'], 0)
            ml_idx = DIFFICULTY_ORDER.get(prediction, 0)

            # If ML and rule disagree by more than 1 level, use rule (safety)
            if abs(ml_idx - rule_idx) > 1:
                return rule_result

            return {
                'recommended_difficulty': prediction,
                'confidence': confidence,
                'reason': f"ML model (v{settings.model_version}) recommends {prediction} based on {features['total_attempts']} past attempts",
                'current_avg_score': features['avg_score'],
                'target_zone': '70-80%',
            }
        except Exception:
            pass

    return rule_result


def _rule_based_difficulty(features: dict) -> dict:
    """Rule-based difficulty recommendation."""
    total = features['total_attempts']
    avg = features['avg_score']
    slope = features['score_slope']

    # New user → start at beginner
    if total == 0:
        return {
            'recommended_difficulty': 'BEGINNER',
            'confidence': 0.9,
            'reason': 'New user — starting at beginner level',
            'current_avg_score': 0,
            'target_zone': '70-80%',
        }

    # Determine current difficulty level
    beg_avg = features['beginner_avg']
    int_avg = features['intermediate_avg']
    adv_avg = features['advanced_avg']
    beg_count = features['beginner_completed']
    int_count = features['intermediate_completed']
    adv_count = features['advanced_completed']

    # If scoring high on beginner → move to intermediate
    if beg_count >= 3 and beg_avg >= 85 and int_count == 0:
        return {
            'recommended_difficulty': 'INTERMEDIATE',
            'confidence': 0.8,
            'reason': f'Consistently scoring {beg_avg:.0f}% on beginner cases — ready for intermediate',
            'current_avg_score': avg,
            'target_zone': '70-80%',
        }

    # If scoring high on intermediate → move to advanced
    if int_count >= 3 and int_avg >= 85 and adv_count == 0:
        return {
            'recommended_difficulty': 'ADVANCED',
            'confidence': 0.75,
            'reason': f'Consistently scoring {int_avg:.0f}% on intermediate cases — ready for advanced',
            'current_avg_score': avg,
            'target_zone': '70-80%',
        }

    # If struggling at current level → step down
    if avg < 50 and slope < 0:
        if adv_count > int_count:
            return {
                'recommended_difficulty': 'INTERMEDIATE',
                'confidence': 0.7,
                'reason': 'Scores declining on advanced cases — recommend stepping back to intermediate',
                'current_avg_score': avg,
                'target_zone': '70-80%',
            }
        elif int_count > beg_count:
            return {
                'recommended_difficulty': 'BEGINNER',
                'confidence': 0.7,
                'reason': 'Scores declining on intermediate cases — recommend stepping back to beginner',
                'current_avg_score': avg,
                'target_zone': '70-80%',
            }

    # If scoring too high (>90%) → increase difficulty
    if avg > 90 and slope >= 0:
        if beg_count > int_count and beg_count > adv_count:
            return {
                'recommended_difficulty': 'INTERMEDIATE',
                'confidence': 0.75,
                'reason': f'Average score {avg:.0f}% is very high — increase difficulty for engagement',
                'current_avg_score': avg,
                'target_zone': '70-80%',
            }
        elif int_count > adv_count:
            return {
                'recommended_difficulty': 'ADVANCED',
                'confidence': 0.7,
                'reason': f'Average score {avg:.0f}% is very high — increase difficulty for engagement',
                'current_avg_score': avg,
                'target_zone': '70-80%',
            }

    # Stay at current level
    if adv_count > 0:
        current = 'ADVANCED'
    elif int_count > 0:
        current = 'INTERMEDIATE'
    else:
        current = 'BEGINNER'

    return {
        'recommended_difficulty': current,
        'confidence': 0.6,
        'reason': f'Maintaining {current} level — current average: {avg:.0f}%',
        'current_avg_score': avg,
        'target_zone': '70-80%',
    }


def recommend_next_cases(user_id: str, limit: int = 5) -> dict:
    """
    Recommend next practice cases for a user.
    Uses content-based filtering on skill dimensions + collaborative filtering.
    """
    from database import SessionLocal
    from sqlalchemy import text

    features = get_user_features(user_id)
    difficulty_rec = recommend_difficulty(user_id)
    target_difficulty = difficulty_rec['recommended_difficulty']

    # Identify weak areas
    skill_dims = {
        'skill_income_classification': features.get('skill_income_classification', 0),
        'skill_deduction_classification': features.get('skill_deduction_classification', 0),
        'skill_tax_calculation': features.get('skill_tax_calculation', 0),
        'skill_regime_optimization': features.get('skill_regime_optimization', 0),
        'skill_gst_supplies': features.get('skill_gst_supplies', 0),
        'skill_gst_itc': features.get('skill_gst_itc', 0),
        'skill_gst_reconciliation': features.get('skill_gst_reconciliation', 0),
    }

    # Sort skills by weakness (lowest first)
    sorted_skills = sorted(skill_dims.items(), key=lambda x: x[1])
    weakest_areas = [s[0] for s in sorted_skills[:3]]

    db = SessionLocal()
    try:
        # Get cases user hasn't attempted yet
        cases = db.execute(text("""
            SELECT pc.id, pc.title, pc.difficulty, pc.category, pc.points, pc.tags,
                   pc."assessmentYear"
            FROM practice_cases pc
            WHERE pc."isPublished" = true
              AND pc.id NOT IN (
                SELECT "caseId" FROM practice_attempts WHERE "userId" = :uid
              )
            ORDER BY pc.difficulty, pc."createdAt" DESC
            LIMIT 50
        """), {"uid": user_id}).fetchall()

        gst_cases = db.execute(text("""
            SELECT gpc.id, gpc.title, gpc.difficulty, gpc."returnType", gpc.points,
                   gpc.tags, gpc."businessName"
            FROM gst_practice_cases gpc
            WHERE gpc."isPublished" = true
              AND gpc.id NOT IN (
                SELECT "caseId" FROM gst_attempts WHERE "userId" = :uid
              )
            ORDER BY gpc.difficulty, gpc."createdAt" DESC
            LIMIT 50
        """), {"uid": user_id}).fetchall()
    finally:
        db.close()

    # Score and rank cases
    scored_cases = []

    for case in cases:
        match_score = _compute_match_score(
            case.difficulty, target_difficulty,
            case.category, weakest_areas, case.tags or []
        )
        reason = _generate_reason(case.difficulty, target_difficulty, case.category, weakest_areas, case.tags or [])
        scored_cases.append({
            'case_id': case.id,
            'title': case.title,
            'category': case.category,
            'difficulty': case.difficulty,
            'points': case.points,
            'match_score': match_score,
            'reason': reason,
        })

    for case in gst_cases:
        match_score = _compute_match_score(
            case.difficulty, target_difficulty,
            'GST', weakest_areas, case.tags or []
        )
        reason = _generate_reason(case.difficulty, target_difficulty, 'GST', weakest_areas, case.tags or [])
        scored_cases.append({
            'case_id': case.id,
            'title': case.title,
            'category': 'GST',
            'difficulty': case.difficulty,
            'points': case.points,
            'match_score': match_score,
            'reason': reason,
        })

    # Sort by match score and return top N
    scored_cases.sort(key=lambda x: x['match_score'], reverse=True)
    top_cases = scored_cases[:limit]

    return {
        'cases': top_cases,
        'user_difficulty': target_difficulty,
    }


def _compute_match_score(
    case_difficulty: str,
    target_difficulty: str,
    category: str,
    weak_areas: list,
    tags: list,
) -> float:
    """Compute how well a case matches the user's needs."""
    score = 0.0

    # Difficulty match (40% weight)
    if case_difficulty == target_difficulty:
        score += 0.4
    elif abs(DIFFICULTY_ORDER.get(case_difficulty, 0) - DIFFICULTY_ORDER.get(target_difficulty, 0)) == 1:
        score += 0.2

    # Weak area match (40% weight)
    tags_lower = [t.lower() for t in (tags or [])]
    for area in weak_areas:
        area_keywords = _get_area_keywords(area)
        if any(kw in tags_lower for kw in area_keywords):
            score += 0.4 / len(weak_areas)
            break

    # Category variety (20% weight) — prefer variety
    score += 0.2 * np.random.uniform(0.5, 1.0)  # Small random factor for variety

    return min(1.0, score)


def _get_area_keywords(area: str) -> list:
    """Get keywords for a skill area."""
    keywords = {
        'skill_income_classification': ['salary', 'income', 'capital gains', 'house property'],
        'skill_deduction_classification': ['80c', '80d', 'deduction', 'hra', 'nps'],
        'skill_tax_calculation': ['tax', 'slab', 'calculation', 'regime'],
        'skill_regime_optimization': ['regime', 'old', 'new', 'optimization'],
        'skill_gst_supplies': ['gstr-1', 'supply', 'b2b', 'b2c', 'outward'],
        'skill_gst_itc': ['itc', 'input tax', 'credit', 'gstr-3b'],
        'skill_gst_reconciliation': ['reconciliation', 'gstr-9', 'gstr-9c', 'annual'],
    }
    return keywords.get(area, [])


def _generate_reason(
    case_difficulty: str,
    target_difficulty: str,
    category: str,
    weak_areas: list,
    tags: list,
) -> str:
    """Generate human-readable reason for recommendation."""
    reasons = []

    if case_difficulty == target_difficulty:
        reasons.append(f"matches your recommended difficulty ({target_difficulty.lower()})")
    else:
        reasons.append(f"{'slightly easier' if DIFFICULTY_ORDER.get(case_difficulty, 0) < DIFFICULTY_ORDER.get(target_difficulty, 0) else 'challenging'} case for growth")

    tags_lower = [t.lower() for t in (tags or [])]
    for area in weak_areas:
        area_keywords = _get_area_keywords(area)
        if any(kw in tags_lower for kw in area_keywords):
            area_name = area.replace('skill_', '').replace('_', ' ')
            reasons.append(f"targets your weak area: {area_name}")
            break

    if category == 'GST':
        reasons.append("builds GST filing skills")
    elif category == 'ITR':
        reasons.append("builds ITR filing skills")

    return " — ".join(reasons)


def recommend_simulation_cases(user_id: str, limit: int = 5) -> dict:
    """
    Recommend simulation case studies for a user.
    Uses tier progress, skill gaps, and ML difficulty to suggest the best next cases.
    """
    from database import SessionLocal
    from sqlalchemy import text

    features = get_user_features(user_id)
    difficulty_rec = recommend_difficulty(user_id)
    target_difficulty = difficulty_rec['recommended_difficulty']

    # Map difficulty to tier (BEGINNER→1-2, INTERMEDIATE→2-3, ADVANCED→3-5)
    if target_difficulty == 'BEGINNER':
        target_tiers = [1, 2]
    elif target_difficulty == 'INTERMEDIATE':
        target_tiers = [2, 3, 4]
    else:
        target_tiers = [3, 4, 5]

    # Identify weak skill areas
    skill_dims = {
        'income_classification': features.get('skill_income_classification', 0),
        'deduction_accuracy': features.get('skill_deduction_classification', 0),
        'tax_calculation': features.get('skill_tax_calculation', 0),
        'regime_optimization': features.get('skill_regime_optimization', 0),
        'gst_supplies': features.get('skill_gst_supplies', 0),
        'gst_itc': features.get('skill_gst_itc', 0),
        'gst_reconciliation': features.get('skill_gst_reconciliation', 0),
    }
    sorted_skills = sorted(skill_dims.items(), key=lambda x: x[1])
    weakest_areas = [s[0] for s in sorted_skills[:3]]

    db = SessionLocal()
    try:
        # Get case studies the user hasn't attempted
        cases = db.execute(text("""
            SELECT cs.id, cs.title, cs.tier, cs.category, cs."estimatedTime",
                   cs."clientProfile"
            FROM case_studies cs
            WHERE cs."isPublished" = true
              AND cs.id NOT IN (
                SELECT "caseStudyId" FROM case_study_attempts WHERE "userId" = :uid
              )
            ORDER BY cs.tier, cs."createdAt" DESC
        """), {"uid": user_id}).fetchall()

        # Get completed case study tiers for progress info
        completed_tiers = db.execute(text("""
            SELECT DISTINCT cs.tier
            FROM case_study_attempts csa
            JOIN case_studies cs ON csa."caseStudyId" = cs.id
            WHERE csa."userId" = :uid AND csa.status = 'SUBMITTED'
        """), {"uid": user_id}).fetchall()
    finally:
        db.close()

    completed_tier_set = {row.tier for row in completed_tiers}
    highest_completed_tier = max(completed_tier_set) if completed_tier_set else 0

    scored_cases = []
    for case in cases:
        match_score = 0.0
        reasons = []

        # Tier match (40% weight)
        if case.tier in target_tiers:
            match_score += 0.4
            reasons.append(f"Tier {case.tier} matches your level ({target_difficulty.lower()})")
        elif case.tier == highest_completed_tier + 1:
            match_score += 0.3
            reasons.append(f"Next tier up from your current progress (Tier {highest_completed_tier})")
        elif case.tier <= highest_completed_tier:
            match_score += 0.1
            reasons.append(f"Review Tier {case.tier} to strengthen fundamentals")

        # Category match with weak areas (40% weight)
        category_lower = (case.category or '').lower()
        for area in weakest_areas:
            general_keywords = {
                'income_classification': ['salary', 'income', 'capital gains', 'house property'],
                'deduction_accuracy': ['deduction', '80c', '80d', 'hra'],
                'tax_calculation': ['tax', 'computation', 'slab', 'calculation'],
                'regime_optimization': ['regime', 'old', 'new', 'optimization'],
                'gst_supplies': ['gst', 'gstr', 'supply', 'b2b'],
                'gst_itc': ['itc', 'input tax', 'credit'],
                'gst_reconciliation': ['reconciliation', 'annual', 'gstr-9'],
            }
            keywords = general_keywords.get(area, [])
            if any(kw in category_lower for kw in keywords):
                match_score += 0.4 / len(weakest_areas)
                area_name = area.replace('_', ' ')
                reasons.append(f"Targets your weak area: {area_name}")
                break

        # Variety factor (20% weight)
        import numpy as np
        match_score += 0.2 * np.random.uniform(0.5, 1.0)

        match_score = min(1.0, match_score)

        scored_cases.append({
            'case_id': case.id,
            'title': case.title,
            'tier': case.tier,
            'category': case.category,
            'estimated_time_min': case.estimatedTime or 30,
            'match_score': round(match_score, 3),
            'reason': ' — '.join(reasons) if reasons else 'Recommended for your current level',
        })

    scored_cases.sort(key=lambda x: x['match_score'], reverse=True)
    top_cases = scored_cases[:limit]

    return {
        'cases': top_cases,
        'user_difficulty': target_difficulty,
        'highest_completed_tier': highest_completed_tier,
        'weak_areas': [area.replace('_', ' ') for area in weakest_areas],
    }


def generate_learning_path(user_id: str, steps: int = 10) -> dict:
    """Generate a personalized 10-step learning path."""
    features = get_user_features(user_id)
    difficulty_rec = recommend_difficulty(user_id)
    target_difficulty = difficulty_rec['recommended_difficulty']

    # Get recommendations
    cases_rec = recommend_next_cases(user_id, limit=8)

    # Identify focus areas
    skill_dims = {
        'income_classification': features.get('skill_income_classification', 0),
        'deduction_classification': features.get('skill_deduction_classification', 0),
        'tax_calculation': features.get('skill_tax_calculation', 0),
        'regime_optimization': features.get('skill_regime_optimization', 0),
        'gst_supplies': features.get('skill_gst_supplies', 0),
        'gst_itc': features.get('skill_gst_itc', 0),
        'gst_reconciliation': features.get('skill_gst_reconciliation', 0),
    }
    sorted_skills = sorted(skill_dims.items(), key=lambda x: x[1])
    focus_areas = [s[0].replace('_', ' ').title() for s in sorted_skills[:3]]

    # Build interleaved path: case → quiz → article → case → ...
    path_steps = []
    case_list = cases_rec['cases']

    for i in range(min(steps, len(case_list) * 2)):
        if i % 3 == 0 and i // 3 < len(case_list):
            # Practice case
            case = case_list[i // 3]
            path_steps.append({
                'step': i + 1,
                'type': 'CASE',
                'item_id': case['case_id'],
                'title': case['title'],
                'reason': case['reason'],
                'estimated_time_min': 15 if case['difficulty'] == 'BEGINNER' else 25 if case['difficulty'] == 'INTERMEDIATE' else 40,
            })
        elif i % 3 == 1:
            # Quiz
            quiz_category = focus_areas[0] if focus_areas else 'Income Tax Basics'
            path_steps.append({
                'step': i + 1,
                'type': 'QUIZ',
                'item_id': 'auto',
                'title': f'Quiz: {quiz_category}',
                'reason': 'Reinforce knowledge with targeted quiz questions',
                'estimated_time_min': 5,
            })
        elif i % 3 == 2:
            # Article
            path_steps.append({
                'step': i + 1,
                'type': 'ARTICLE',
                'item_id': 'auto',
                'title': f'Read: {focus_areas[min(i // 3, len(focus_areas) - 1)] if focus_areas else "Tax Basics"}',
                'reason': 'Build conceptual understanding before next practice case',
                'estimated_time_min': 10,
            })

    total_hours = sum(s['estimated_time_min'] for s in path_steps) / 60

    return {
        'steps': path_steps[:steps],
        'focus_areas': focus_areas,
        'estimated_total_hours': round(total_hours, 1),
    }
