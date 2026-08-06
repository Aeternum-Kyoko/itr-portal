"""
Feature engineering for ML models.
Extracts user features from PostgreSQL for adaptive difficulty,
performance prediction, and clustering.
"""

import numpy as np
import pandas as pd
import time
from sqlalchemy import text
from database import SessionLocal
from config import settings

# Cache for bulk feature extraction (avoids re-querying all users on every call)
_features_cache = None
_features_cache_ts = 0
_CACHE_TTL_SECONDS = 60  # 1 minute


def extract_user_features_df(use_cache: bool = True) -> pd.DataFrame:
    """
    Extract all user features from the database as a DataFrame.
    Each row represents a user with computed features.
    Uses a 60-second cache to avoid repeated full DB scans.
    """
    global _features_cache, _features_cache_ts
    if use_cache and _features_cache is not None and (time.time() - _features_cache_ts) < _CACHE_TTL_SECONDS:
        return _features_cache

    db = SessionLocal()
    try:
        # Get all users with role STUDENT
        users = pd.read_sql(text("""
            SELECT id, email, name, xp, level, streak,
                   "lastActiveAt", "createdAt"
            FROM users
            WHERE role = 'STUDENT'
        """), db)

        if users.empty:
            return pd.DataFrame()

        # Get ITR attempt stats
        itr_attempts = pd.read_sql(text("""
            SELECT pa."userId" as user_id,
                   pa."totalScore",
                   pa."timeTakenSeconds",
                   pa.status,
                   pa."completedAt",
                   pa.scoring,
                   pc.difficulty,
                   pc.category,
                   pc."assessmentYear"
            FROM practice_attempts pa
            JOIN practice_cases pc ON pa."caseId" = pc.id
        """), db)

        # Get GST attempt stats
        gst_attempts = pd.read_sql(text("""
            SELECT ga."userId" as user_id,
                   ga."totalScore",
                   ga."timeTakenSeconds",
                   ga.status,
                   ga."completedAt",
                   ga.scoring,
                   gpc.difficulty,
                   gpc."returnType"
            FROM gst_attempts ga
            JOIN gst_practice_cases gpc ON ga."caseId" = gpc.id
        """), db)

        # Get quiz attempt stats
        quiz_attempts = pd.read_sql(text("""
            SELECT "userId" as user_id, "isCorrect", "timeTakenSec", "createdAt"
            FROM quiz_attempts
        """), db)

        # Get learning progress
        learning_progress = pd.read_sql(text("""
            SELECT "userId" as user_id, module, "totalAttempts",
                   "completedCount", "avgScore", "lastAttemptAt"
            FROM user_learning_progress
        """), db)

    finally:
        db.close()

    features = []

    for _, user in users.iterrows():
        user_id = user['id']
        feat = _compute_user_features(
            user_id, user, itr_attempts, gst_attempts,
            quiz_attempts, learning_progress
        )
        features.append(feat)

    df = pd.DataFrame(features)

    # Update cache
    _features_cache = df
    _features_cache_ts = time.time()

    return df


def _compute_user_features(
    user_id: str,
    user_row: pd.Series,
    itr_df: pd.DataFrame,
    gst_df: pd.DataFrame,
    quiz_df: pd.DataFrame,
    progress_df: pd.DataFrame,
) -> dict:
    """Compute all features for a single user."""

    # ─── ITR Attempts ─────────────────────────────────────────────────────
    user_itr = itr_df[itr_df['user_id'] == user_id] if not itr_df.empty else pd.DataFrame()
    completed_itr = user_itr[user_itr['status'] == 'COMPLETED'] if not user_itr.empty else pd.DataFrame()

    itr_scores = completed_itr['totalScore'].dropna().tolist() if not completed_itr.empty else []
    itr_times = completed_itr['timeTakenSeconds'].dropna().tolist() if not completed_itr.empty else []

    # Difficulty breakdown
    beg_itr = completed_itr[completed_itr['difficulty'] == 'BEGINNER'] if not completed_itr.empty else pd.DataFrame()
    int_itr = completed_itr[completed_itr['difficulty'] == 'INTERMEDIATE'] if not completed_itr.empty else pd.DataFrame()
    adv_itr = completed_itr[completed_itr['difficulty'] == 'ADVANCED'] if not completed_itr.empty else pd.DataFrame()

    # ─── GST Attempts ─────────────────────────────────────────────────────
    user_gst = gst_df[gst_df['user_id'] == user_id] if not gst_df.empty else pd.DataFrame()
    completed_gst = user_gst[user_gst['status'] == 'COMPLETED'] if not user_gst.empty else pd.DataFrame()

    gst_scores = completed_gst['totalScore'].dropna().tolist() if not completed_gst.empty else []

    # ─── Quiz Attempts ────────────────────────────────────────────────────
    user_quiz = quiz_df[quiz_df['user_id'] == user_id] if not quiz_df.empty else pd.DataFrame()
    quiz_correct = user_quiz['isCorrect'].sum() if not user_quiz.empty else 0
    quiz_total = len(user_quiz) if not user_quiz.empty else 0

    # ─── Combined scores ──────────────────────────────────────────────────
    all_scores = itr_scores + gst_scores
    all_times = itr_times + completed_gst['timeTakenSeconds'].dropna().tolist() if not completed_gst.empty else itr_times

    # Score trend (last 10)
    score_trend = all_scores[-10:] if len(all_scores) >= 10 else all_scores
    time_trend = all_times[-10:] if len(all_times) >= 10 else all_times

    # ─── Skill dimensions (from scoring breakdown in attempts) ────────────
    # Extract real per-skill scores from the scoring JSON field in attempts
    skill_scores = _extract_skill_scores(user_itr, user_gst, user_quiz)
    skill_income = skill_scores.get('income_classification', 0)
    skill_deduction = skill_scores.get('deduction_accuracy', 0)
    skill_tax_calc = skill_scores.get('tax_calculation', 0)
    skill_optimization = skill_scores.get('regime_optimization', 0)
    skill_gst_supplies = skill_scores.get('gst_supplies', 0)
    skill_gst_itc = skill_scores.get('gst_itc', 0)
    skill_gst_recon = skill_scores.get('gst_reconciliation', 0)

    # ─── Engagement ───────────────────────────────────────────────────────
    streak = user_row.get('streak', 0) or 0
    days_active = _compute_days_active(user_row)
    cases_per_week = _compute_cases_per_week(len(all_scores), user_row)
    xp_per_week = _compute_xp_per_week(user_row.get('xp', 0) or 0, user_row)

    # Last active
    last_active = user_row.get('lastActiveAt')
    last_active_days_ago = _days_since(last_active) if last_active else 999

    # ─── Difficulty distribution ──────────────────────────────────────────
    beg_count = len(beg_itr)
    int_count = len(int_itr)
    adv_count = len(adv_itr)
    total_completed = len(all_scores)

    beg_pct = beg_count / total_completed if total_completed > 0 else 0
    int_pct = int_count / total_completed if total_completed > 0 else 0
    adv_pct = adv_count / total_completed if total_completed > 0 else 0

    beg_avg = beg_itr['totalScore'].mean() if not beg_itr.empty else 0
    int_avg = int_itr['totalScore'].mean() if not int_itr.empty else 0
    adv_avg = adv_itr['totalScore'].mean() if not adv_itr.empty else 0

    # ─── Trend slope ──────────────────────────────────────────────────────
    score_slope = _compute_trend_slope(score_trend)
    time_slope = _compute_trend_slope(time_trend)

    # ─── Abandonment rate ─────────────────────────────────────────────────
    total_itr_started = len(user_itr) if not user_itr.empty else 0
    abandonment_rate = 0
    if total_itr_started > 0:
        abandoned = total_itr_started - len(completed_itr)
        abandonment_rate = abandoned / total_itr_started

    return {
        'user_id': user_id,
        'total_attempts': total_completed,
        'avg_score': np.mean(all_scores) if all_scores else 0,
        'avg_time_taken': np.mean(all_times) if all_times else 0,
        'score_trend': score_trend,
        'time_trend': time_trend,
        'score_slope': score_slope,
        'time_slope': time_slope,

        # Category breakdown
        'itr_avg': np.mean(itr_scores) if itr_scores else 0,
        'gst_avg': np.mean(gst_scores) if gst_scores else 0,
        'quiz_accuracy': (quiz_correct / quiz_total * 100) if quiz_total > 0 else 0,
        'quiz_total': quiz_total,
        'quiz_correct': quiz_correct,

        # Skill dimensions
        'skill_income_classification': skill_income,
        'skill_deduction_classification': skill_deduction,
        'skill_tax_calculation': skill_tax_calc,
        'skill_regime_optimization': skill_optimization,
        'skill_gst_supplies': skill_gst_supplies,
        'skill_gst_itc': skill_gst_itc,
        'skill_gst_reconciliation': skill_gst_recon,

        # Engagement
        'streak_days': streak,
        'days_active': days_active,
        'cases_per_week': cases_per_week,
        'xp_per_week': xp_per_week,
        'last_active_days_ago': last_active_days_ago,
        'abandonment_rate': abandonment_rate,

        # Difficulty
        'beginner_completed': beg_count,
        'intermediate_completed': int_count,
        'advanced_completed': adv_count,
        'beginner_avg': beg_avg,
        'intermediate_avg': int_avg,
        'advanced_avg': adv_avg,
        'beginner_pct': beg_pct,
        'intermediate_pct': int_pct,
        'advanced_pct': adv_pct,

        # User profile
        'xp': user_row.get('xp', 0) or 0,
        'level': user_row.get('level', 1) or 1,
    }


def _extract_skill_scores(itr_df: pd.DataFrame, gst_df: pd.DataFrame, quiz_df: pd.DataFrame) -> dict:
    """
    Extract real per-skill scores from the scoring JSON field in attempts.
    The scoring field contains breakdowns like:
    { "incomeClassification": {"score": 80, "max": 100}, ... }
    Falls back to overall average if scoring field is not available.
    """
    import json

    skill_totals = {}
    skill_counts = {}

    SKILL_MAP = {
        'income': 'income_classification',
        'salary': 'income_classification',
        'deduction': 'deduction_accuracy',
        'tax': 'tax_calculation',
        'regime': 'regime_optimization',
        'computation': 'tax_calculation',
        'compliance': 'tax_calculation',
        'supply': 'gst_supplies',
        'gstr': 'gst_supplies',
        'itc': 'gst_itc',
        'input': 'gst_itc',
        'reconciliation': 'gst_reconciliation',
        'annual': 'gst_reconciliation',
    }

    def _parse_scoring(row, scoring_col):
        """Parse scoring JSON from a dataframe row."""
        val = row.get(scoring_col)
        if val is None:
            return {}
        if isinstance(val, dict):
            return val
        if isinstance(val, str):
            try:
                return json.loads(val)
            except (json.JSONDecodeError, TypeError):
                return {}
        return {}

    # Check which scoring column exists
    for df, scoring_col in [(itr_df, 'scoring'), (gst_df, 'scoring')]:
        if df.empty:
            continue
        completed = df[df['status'] == 'COMPLETED'] if 'status' in df.columns else df
        for _, row in completed.iterrows():
            scoring = _parse_scoring(row, scoring_col)
            if not scoring:
                continue
            for key, val in scoring.items():
                if not isinstance(val, dict):
                    continue
                score = val.get('score', 0)
                max_val = val.get('max', 0) or val.get('maxMarks', 0)
                if max_val <= 0:
                    continue
                normalized = (score / max_val) * 100
                key_lower = key.lower()
                skill_key = None
                for pattern, skill in SKILL_MAP.items():
                    if pattern in key_lower:
                        skill_key = skill
                        break
                if skill_key:
                    skill_totals[skill_key] = skill_totals.get(skill_key, 0) + normalized
                    skill_counts[skill_key] = skill_counts.get(skill_key, 0) + 1

    # Also extract from quiz attempts — map to income_classification and deduction_accuracy
    if not quiz_df.empty:
        quiz_correct = quiz_df['isCorrect'].sum() if 'isCorrect' in quiz_df.columns else 0
        quiz_total = len(quiz_df)
        if quiz_total > 0:
            quiz_score = (quiz_correct / quiz_total) * 100
            skill_totals['income_classification'] = skill_totals.get('income_classification', 0) + quiz_score
            skill_counts['income_classification'] = skill_counts.get('income_classification', 0) + 1

    # Compute averages, fall back to 0
    result = {}
    for skill in ['income_classification', 'deduction_accuracy', 'tax_calculation',
                   'regime_optimization', 'gst_supplies', 'gst_itc', 'gst_reconciliation']:
        if skill in skill_totals and skill_counts[skill] > 0:
            result[skill] = skill_totals[skill] / skill_counts[skill]
        else:
            result[skill] = 0

    return result


def _compute_days_active(user_row: pd.Series) -> int:
    """Compute days since user joined."""
    from datetime import datetime
    created = user_row.get('createdAt')
    if created is None:
        return 0
    if isinstance(created, str):
        created = datetime.fromisoformat(created.replace('Z', '+00:00'))
    return max(0, (datetime.now(created.tzinfo) - created).days)


def _compute_cases_per_week(total_cases: int, user_row: pd.Series) -> float:
    """Compute cases completed per week."""
    days = _compute_days_active(user_row)
    if days == 0:
        return 0
    weeks = max(1, days / 7)
    return total_cases / weeks


def _compute_xp_per_week(xp: int, user_row: pd.Series) -> float:
    """Compute XP earned per week."""
    days = _compute_days_active(user_row)
    if days == 0:
        return 0
    weeks = max(1, days / 7)
    return xp / weeks


def _days_since(date_val) -> int:
    """Compute days since a given date."""
    from datetime import datetime
    if isinstance(date_val, str):
        date_val = datetime.fromisoformat(date_val.replace('Z', '+00:00'))
    now = datetime.now(date_val.tzinfo) if hasattr(date_val, 'tzinfo') else datetime.now()
    return max(0, (now - date_val).days)


def _compute_trend_slope(values: list) -> float:
    """Compute linear regression slope of a trend."""
    if len(values) < 2:
        return 0
    x = np.arange(len(values))
    y = np.array(values)
    if np.std(y) == 0:
        return 0
    slope = np.polyfit(x, y, 1)[0]
    return float(slope)


def get_feature_vector(user_features: dict) -> np.ndarray:
    """
    Convert user features dict to a numerical feature vector
    for ML model input (25 dimensions).
    """
    vec = [
        user_features.get('total_attempts', 0),
        user_features.get('avg_score', 0),
        user_features.get('avg_time_taken', 0),
        user_features.get('score_slope', 0),
        user_features.get('time_slope', 0),
        user_features.get('itr_avg', 0),
        user_features.get('gst_avg', 0),
        user_features.get('quiz_accuracy', 0),
        user_features.get('skill_income_classification', 0),
        user_features.get('skill_deduction_classification', 0),
        user_features.get('skill_tax_calculation', 0),
        user_features.get('skill_regime_optimization', 0),
        user_features.get('skill_gst_supplies', 0),
        user_features.get('skill_gst_itc', 0),
        user_features.get('skill_gst_reconciliation', 0),
        user_features.get('streak_days', 0),
        user_features.get('days_active', 0),
        user_features.get('cases_per_week', 0),
        user_features.get('xp_per_week', 0),
        user_features.get('last_active_days_ago', 999),
        user_features.get('abandonment_rate', 0),
        user_features.get('beginner_pct', 0),
        user_features.get('intermediate_pct', 0),
        user_features.get('advanced_pct', 0),
        user_features.get('level', 1),
    ]
    return np.array(vec, dtype=np.float32)


def get_user_features(user_id: str) -> dict:
    """
    Get features for a single user.
    Uses a direct DB query for just that user (avoids extracting all users).
    Falls back to cache if the single-user query fails.
    """
    # Try direct single-user extraction first
    try:
        feat = _extract_single_user_features(user_id)
        if feat is not None:
            return feat
    except Exception:
        pass

    # Fall back to cached bulk extraction
    df = extract_user_features_df(use_cache=True)
    if df.empty:
        return _empty_features(user_id)
    row = df[df['user_id'] == user_id]
    if row.empty:
        return _empty_features(user_id)
    return row.iloc[0].to_dict()


def _extract_single_user_features(user_id: str) -> dict | None:
    """
    Extract features for a single user directly from the database.
    Much faster than extracting all users when only one user is needed.
    Returns None if the user doesn't exist.
    """
    db = SessionLocal()
    try:
        user = pd.read_sql(text("""
            SELECT id, email, name, xp, level, streak,
                   "lastActiveAt", "createdAt"
            FROM users
            WHERE id = :uid AND role = 'STUDENT'
        """), db, params={"uid": user_id})

        if user.empty:
            return None

        user_row = user.iloc[0]

        itr_attempts = pd.read_sql(text("""
            SELECT pa."userId" as user_id,
                   pa."totalScore",
                   pa."timeTakenSeconds",
                   pa.status,
                   pa."completedAt",
                   pa.scoring,
                   pc.difficulty,
                   pc.category,
                   pc."assessmentYear"
            FROM practice_attempts pa
            JOIN practice_cases pc ON pa."caseId" = pc.id
            WHERE pa."userId" = :uid
        """), db, params={"uid": user_id})

        gst_attempts = pd.read_sql(text("""
            SELECT ga."userId" as user_id,
                   ga."totalScore",
                   ga."timeTakenSeconds",
                   ga.status,
                   ga."completedAt",
                   ga.scoring,
                   gpc.difficulty,
                   gpc."returnType"
            FROM gst_attempts ga
            JOIN gst_practice_cases gpc ON ga."caseId" = gpc.id
            WHERE ga."userId" = :uid
        """), db, params={"uid": user_id})

        quiz_attempts = pd.read_sql(text("""
            SELECT "userId" as user_id, "isCorrect", "timeTakenSec", "createdAt"
            FROM quiz_attempts
            WHERE "userId" = :uid
        """), db, params={"uid": user_id})

        learning_progress = pd.read_sql(text("""
            SELECT "userId" as user_id, module, "totalAttempts",
                   "completedCount", "avgScore", "lastAttemptAt"
            FROM user_learning_progress
            WHERE "userId" = :uid
        """), db, params={"uid": user_id})
    finally:
        db.close()

    return _compute_user_features(
        user_id, user_row, itr_attempts, gst_attempts,
        quiz_attempts, learning_progress
    )


def _empty_features(user_id: str) -> dict:
    """Return empty features for a new user."""
    return {
        'user_id': user_id,
        'total_attempts': 0,
        'avg_score': 0,
        'avg_time_taken': 0,
        'score_trend': [],
        'time_trend': [],
        'score_slope': 0,
        'time_slope': 0,
        'itr_avg': 0,
        'gst_avg': 0,
        'quiz_accuracy': 0,
        'quiz_total': 0,
        'quiz_correct': 0,
        'skill_income_classification': 0,
        'skill_deduction_classification': 0,
        'skill_tax_calculation': 0,
        'skill_regime_optimization': 0,
        'skill_gst_supplies': 0,
        'skill_gst_itc': 0,
        'skill_gst_reconciliation': 0,
        'streak_days': 0,
        'days_active': 0,
        'cases_per_week': 0,
        'xp_per_week': 0,
        'last_active_days_ago': 999,
        'abandonment_rate': 0,
        'beginner_completed': 0,
        'intermediate_completed': 0,
        'advanced_completed': 0,
        'beginner_avg': 0,
        'intermediate_avg': 0,
        'advanced_avg': 0,
        'beginner_pct': 0,
        'intermediate_pct': 0,
        'advanced_pct': 0,
        'xp': 0,
        'level': 1,
    }
