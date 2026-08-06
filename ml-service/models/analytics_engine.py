"""
Learning Analytics & Clustering Engine.
K-Means + DBSCAN for student clustering, Random Forest for at-risk detection.
"""

import os
import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from typing import Optional
from config import settings
from utils.feature_engineering import extract_user_features_df, get_feature_vector, get_user_features

CLUSTER_MODEL_PATH = Path(settings.model_dir) / "student_clusters.pkl"
SCALER_PATH = Path(settings.model_dir) / "cluster_scaler.pkl"
RISK_MODEL_PATH = Path(settings.model_dir) / "risk_model.pkl"

_cluster_model = None
_cluster_scaler = None
_risk_model = None

CLUSTER_LABELS = {
    0: {'label': 'Beginners', 'description': 'New users building foundational knowledge', 'learning_style': 'structured'},
    1: {'label': 'Progressing', 'description': 'Active learners improving steadily', 'learning_style': 'balanced'},
    2: {'label': 'Advanced', 'description': 'High-performing users ready for challenges', 'learning_style': 'self-directed'},
    3: {'label': 'GST Specialists', 'description': 'Strong GST skills, developing ITR skills', 'learning_style': 'specialized'},
    4: {'label': 'ITR Specialists', 'description': 'Strong ITR skills, developing GST skills', 'learning_style': 'specialized'},
    5: {'label': 'At-Risk', 'description': 'Declining engagement, needs intervention', 'learning_style': 'needs-support'},
    6: {'label': 'Power Users', 'description': 'High performance across all areas', 'learning_style': 'expert'},
}


def _load_models():
    """Load trained models if available."""
    global _cluster_model, _cluster_scaler, _risk_model
    if CLUSTER_MODEL_PATH.exists():
        _cluster_model = joblib.load(str(CLUSTER_MODEL_PATH))
    if SCALER_PATH.exists():
        _cluster_scaler = joblib.load(str(SCALER_PATH))
    if RISK_MODEL_PATH.exists():
        _risk_model = joblib.load(str(RISK_MODEL_PATH))


def _ensure_loaded():
    """Ensure models are loaded."""
    if _cluster_model is None and CLUSTER_MODEL_PATH.exists():
        _load_models()


def get_cluster_distribution() -> dict:
    """Get distribution of students across clusters."""
    df = extract_user_features_df()

    if df.empty:
        return {'clusters': [], 'total_users': 0, 'model_version': 'heuristic-v1'}

    _ensure_loaded()

    # Extract feature vectors
    feature_cols = [
        'total_attempts', 'avg_score', 'avg_time_taken', 'score_slope', 'time_slope',
        'itr_avg', 'gst_avg', 'quiz_accuracy',
        'skill_income_classification', 'skill_deduction_classification',
        'skill_tax_calculation', 'skill_regime_optimization',
        'skill_gst_supplies', 'skill_gst_itc', 'skill_gst_reconciliation',
        'streak_days', 'days_active', 'cases_per_week', 'xp_per_week',
        'last_active_days_ago', 'abandonment_rate',
        'beginner_pct', 'intermediate_pct', 'advanced_pct', 'level',
    ]

    X = df[feature_cols].fillna(0).values.astype(np.float32)

    if _cluster_model is not None and _cluster_scaler is not None:
        X_scaled = _cluster_scaler.transform(X)
        labels = _cluster_model.predict(X_scaled)
    else:
        # Heuristic clustering
        labels = _heuristic_cluster(df)

    # Build cluster info
    cluster_infos = []
    for cluster_id in sorted(set(labels)):
        mask = labels == cluster_id
        cluster_users = df[mask]

        info = CLUSTER_LABELS.get(cluster_id, {
            'label': f'Cluster {cluster_id}',
            'description': 'Unclassified group',
            'learning_style': 'unknown',
        })

        cluster_infos.append({
            'cluster_id': int(cluster_id),
            'label': info['label'],
            'description': info['description'],
            'user_count': int(mask.sum()),
            'avg_score': round(float(cluster_users['avg_score'].mean()), 1) if not cluster_users.empty else 0,
            'avg_xp': round(float(cluster_users['xp'].mean()), 1) if not cluster_users.empty else 0,
            'characteristics': {
                'avg_attempts': round(float(cluster_users['total_attempts'].mean()), 1) if not cluster_users.empty else 0,
                'avg_streak': round(float(cluster_users['streak_days'].mean()), 1) if not cluster_users.empty else 0,
                'avg_quiz_accuracy': round(float(cluster_users['quiz_accuracy'].mean()), 1) if not cluster_users.empty else 0,
                'learning_style': info['learning_style'],
            },
        })

    return {
        'clusters': cluster_infos,
        'total_users': len(df),
        'model_version': settings.model_version if _cluster_model else 'heuristic-v1',
    }


def _heuristic_cluster(df: pd.DataFrame) -> np.ndarray:
    """Rule-based clustering when ML model not available."""
    labels = []
    for _, row in df.iterrows():
        avg = row.get('avg_score', 0)
        total = row.get('total_attempts', 0)
        itr_avg = row.get('itr_avg', 0)
        gst_avg = row.get('gst_avg', 0)
        streak = row.get('streak_days', 0)
        last_active = row.get('last_active_days_ago', 999)
        xp = row.get('xp', 0)

        if total == 0 or (total < 3 and avg < 50):
            labels.append(0)  # Beginner
        elif last_active > 14 and total > 3:
            labels.append(5)  # At-risk
        elif avg >= 80 and total >= 10 and streak >= 5:
            labels.append(6)  # Power user
        elif avg >= 70 and total >= 5:
            labels.append(2)  # Advanced
        elif gst_avg > itr_avg + 15 and gst_avg > 50:
            labels.append(3)  # GST specialist
        elif itr_avg > gst_avg + 15 and itr_avg > 50:
            labels.append(4)  # ITR specialist
        elif total >= 3 and avg > 50:
            labels.append(1)  # Progressing
        else:
            labels.append(0)  # Beginner

    return np.array(labels)


def get_at_risk_students() -> dict:
    """Detect at-risk students using ML model or heuristics."""
    df = extract_user_features_df()

    if df.empty:
        return {'at_risk_students': [], 'total_checked': 0}

    _ensure_loaded()

    at_risk = []

    for _, row in df.iterrows():
        risk_score = _compute_risk_score(row)
        risk_factors = _identify_risk_factors(row)

        if risk_score > 0.3:
            at_risk.append({
                'user_id': row['user_id'],
                'name': '',  # Would need to join with users table
                'risk_score': round(risk_score, 3),
                'risk_factors': risk_factors,
                'last_active_days_ago': int(row.get('last_active_days_ago', 999)),
                'recommended_action': _get_risk_action(risk_score, risk_factors),
            })

    # Sort by risk score descending
    at_risk.sort(key=lambda x: x['risk_score'], reverse=True)

    return {
        'at_risk_students': at_risk[:50],  # Top 50
        'total_checked': len(df),
    }


def _compute_risk_score(row: pd.Series) -> float:
    """Compute risk score (0-1) for a user."""
    score = 0.0

    # Inactivity
    last_active = row.get('last_active_days_ago', 999)
    if last_active > 14:
        score += 0.3
    elif last_active > 7:
        score += 0.15

    # Declining scores
    slope = row.get('score_slope', 0)
    if slope < -2:
        score += 0.25
    elif slope < -1:
        score += 0.1

    # High abandonment
    abandonment = row.get('abandonment_rate', 0)
    if abandonment > 0.5:
        score += 0.2

    # Low engagement
    cases_per_week = row.get('cases_per_week', 0)
    if cases_per_week < 0.5 and row.get('total_attempts', 0) > 3:
        score += 0.15

    # Low quiz accuracy
    quiz_acc = row.get('quiz_accuracy', 0)
    if quiz_acc < 40 and row.get('quiz_total', 0) > 5:
        score += 0.1

    return min(1.0, score)


def _identify_risk_factors(row: pd.Series) -> list:
    """Identify specific risk factors for a user."""
    factors = []

    last_active = row.get('last_active_days_ago', 999)
    if last_active > 14:
        factors.append(f'Inactive for {last_active} days')
    elif last_active > 7:
        factors.append(f'Reduced activity ({last_active} days since last login)')

    slope = row.get('score_slope', 0)
    if slope < -2:
        factors.append('Scores declining rapidly')
    elif slope < -1:
        factors.append('Scores trending down')

    abandonment = row.get('abandonment_rate', 0)
    if abandonment > 0.5:
        factors.append(f'High abandonment rate ({abandonment*100:.0f}%)')

    cases_per_week = row.get('cases_per_week', 0)
    if cases_per_week < 0.5 and row.get('total_attempts', 0) > 3:
        factors.append('Low weekly engagement')

    quiz_acc = row.get('quiz_accuracy', 0)
    if quiz_acc < 40 and row.get('quiz_total', 0) > 5:
        factors.append(f'Low quiz accuracy ({quiz_acc:.0f}%)')

    return factors if factors else ['No specific factors identified']


def _get_risk_action(risk_score: float, factors: list) -> str:
    """Get recommended action for at-risk student."""
    if risk_score > 0.7:
        return 'Send email notification with personalized case recommendations and offer support'
    elif risk_score > 0.5:
        return 'Show motivational message on dashboard + recommend easier cases to rebuild confidence'
    else:
        return 'Suggest a daily challenge to re-engage and maintain learning streak'


def get_user_cluster_info(user_id: str) -> dict:
    """Get cluster info for a specific user."""
    df = extract_user_features_df()

    if df.empty:
        return {
            'cluster_id': 0,
            'cluster_label': 'Beginners',
            'description': 'New user — start with beginner cases',
            'similar_users': [],
            'learning_style': 'structured',
        }

    row = df[df['user_id'] == user_id]
    if row.empty:
        return {
            'cluster_id': 0,
            'cluster_label': 'Beginners',
            'description': 'New user — start with beginner cases',
            'similar_users': [],
            'learning_style': 'structured',
        }

    user_row = row.iloc[0]

    _ensure_loaded()

    feature_cols = [
        'total_attempts', 'avg_score', 'avg_time_taken', 'score_slope', 'time_slope',
        'itr_avg', 'gst_avg', 'quiz_accuracy',
        'skill_income_classification', 'skill_deduction_classification',
        'skill_tax_calculation', 'skill_regime_optimization',
        'skill_gst_supplies', 'skill_gst_itc', 'skill_gst_reconciliation',
        'streak_days', 'days_active', 'cases_per_week', 'xp_per_week',
        'last_active_days_ago', 'abandonment_rate',
        'beginner_pct', 'intermediate_pct', 'advanced_pct', 'level',
    ]

    X = df[feature_cols].fillna(0).values.astype(np.float32)

    if _cluster_model is not None and _cluster_scaler is not None:
        X_scaled = _cluster_scaler.transform(X)
        labels = _cluster_model.predict(X_scaled)
    else:
        labels = _heuristic_cluster(df)

    user_idx = df.index[df['user_id'] == user_id][0]
    user_cluster = int(labels[user_idx])

    info = CLUSTER_LABELS.get(user_cluster, {
        'label': f'Cluster {user_cluster}',
        'description': 'Unclassified',
        'learning_style': 'unknown',
    })

    # Find similar users (same cluster)
    same_cluster_mask = labels == user_cluster
    same_cluster_users = df[same_cluster_mask]
    similar = []
    for _, su in same_cluster_users.head(5).iterrows():
        if su['user_id'] != user_id:
            similar.append({
                'user_id': su['user_id'],
                'avg_score': round(float(su['avg_score']), 1),
                'level': int(su.get('level', 1)),
            })

    return {
        'cluster_id': user_cluster,
        'cluster_label': info['label'],
        'description': info['description'],
        'similar_users': similar,
        'learning_style': info['learning_style'],
    }


def get_personal_insights(user_id: str) -> dict:
    """Get personal learning insights for a user."""
    cluster_info = get_user_cluster_info(user_id)
    features = get_user_features(user_id)

    # Determine preferred content type
    quiz_total = features.get('quiz_total', 0)
    total_attempts = features.get('total_attempts', 0)

    if total_attempts > quiz_total * 2:
        preferred = 'practice-cases'
    elif quiz_total > total_attempts * 2:
        preferred = 'quizzes'
    else:
        preferred = 'balanced'

    # Similar user suggestions (collaborative filtering)
    similar_users = cluster_info.get('similar_users', [])
    suggestions = []
    for su in similar_users[:3]:
        suggestions.append({
            'user_id': su['user_id'],
            'suggestion': f"Users with similar profiles scored {su['avg_score']}% — try their practice cases",
        })

    # Weekly report
    weekly_report = {
        'cases_completed': int(features.get('cases_per_week', 0) * 1),  # This week
        'avg_score': round(float(features.get('avg_score', 0)), 1),
        'xp_earned': int(features.get('xp_per_week', 0) * 1),
        'streak_days': int(features.get('streak_days', 0)),
        'quiz_accuracy': round(float(features.get('quiz_accuracy', 0)), 1),
    }

    return {
        'cluster_label': cluster_info['cluster_label'],
        'learning_style': cluster_info['learning_style'],
        'preferred_content_type': preferred,
        'similar_user_suggestions': suggestions,
        'weekly_report': weekly_report,
    }


def get_content_effectiveness() -> dict:
    """Get effectiveness metrics for content items."""
    from database import SessionLocal
    from sqlalchemy import text

    db = SessionLocal()
    try:
        # ITR cases effectiveness
        itr_stats = db.execute(text("""
            SELECT pc.id, pc.title, 'ITR' as type,
                   COUNT(pa.id) as attempts,
                   AVG(pa."totalScore") as avg_score,
                   COUNT(CASE WHEN pa.status = 'COMPLETED' THEN 1 END)::float /
                   NULLIF(COUNT(pa.id), 0) as completion_rate
            FROM practice_cases pc
            LEFT JOIN practice_attempts pa ON pa."caseId" = pc.id
            WHERE pc."isPublished" = true
            GROUP BY pc.id, pc.title
            ORDER BY attempts DESC
            LIMIT 20
        """)).fetchall()

        # GST cases effectiveness
        gst_stats = db.execute(text("""
            SELECT gpc.id, gpc.title, 'GST' as type,
                   COUNT(ga.id) as attempts,
                   AVG(ga."totalScore") as avg_score,
                   COUNT(CASE WHEN ga.status = 'COMPLETED' THEN 1 END)::float /
                   NULLIF(COUNT(ga.id), 0) as completion_rate
            FROM gst_practice_cases gpc
            LEFT JOIN gst_attempts ga ON ga."caseId" = gpc.id
            WHERE gpc."isPublished" = true
            GROUP BY gpc.id, gpc.title
            ORDER BY attempts DESC
            LIMIT 20
        """)).fetchall()

        items = []
        for stat in list(itr_stats) + list(gst_stats):
            engagement = (stat.attempts or 0) * (stat.completion_rate or 0)
            items.append({
                'content_id': stat.id,
                'title': stat.title,
                'type': stat.type,
                'engagement_score': round(float(engagement), 2),
                'avg_score': round(float(stat.avg_score or 0), 1),
                'completion_rate': round(float(stat.completion_rate or 0) * 100, 1),
            })

        items.sort(key=lambda x: x['engagement_score'], reverse=True)

        return {'items': items[:30]}
    finally:
        db.close()


def get_platform_trends() -> dict:
    """Get platform-wide learning trends."""
    from database import SessionLocal
    from sqlalchemy import text

    db = SessionLocal()
    try:
        # Daily trends for last 30 days
        trends = db.execute(text("""
            SELECT DATE("completedAt") as date,
                   AVG("totalScore") as avg_score,
                   COUNT(*) as attempts
            FROM (
                SELECT "totalScore", "completedAt" FROM practice_attempts
                WHERE status = 'COMPLETED' AND "completedAt" >= NOW() - INTERVAL '30 days'
                UNION ALL
                SELECT "totalScore", "completedAt" FROM gst_attempts
                WHERE status = 'COMPLETED' AND "completedAt" >= NOW() - INTERVAL '30 days'
            ) combined
            GROUP BY DATE("completedAt")
            ORDER BY date
        """)).fetchall()

        # Module averages
        itr_avg = db.execute(text(
            'SELECT AVG("totalScore") FROM practice_attempts WHERE status = \'COMPLETED\''
        )).scalar() or 0

        gst_avg = db.execute(text(
            'SELECT AVG("totalScore") FROM gst_attempts WHERE status = \'COMPLETED\''
        )).scalar() or 0

        quiz_avg = db.execute(text(
            'SELECT AVG(CASE WHEN "isCorrect" THEN 100 ELSE 0 END) FROM quiz_attempts'
        )).scalar() or 0

        active_users = db.execute(text(
            'SELECT COUNT(DISTINCT "userId") FROM practice_attempts WHERE "completedAt" >= NOW() - INTERVAL \'7 days\''
        )).scalar() or 0

        trend_list = []
        for t in trends:
            trend_list.append({
                'date': str(t.date) if t.date else '',
                'avg_score': round(float(t.avg_score or 0), 1),
                'active_users': active_users,
                'attempts': int(t.attempts or 0),
            })

        return {
            'trends': trend_list,
            'itr_avg': round(float(itr_avg), 1),
            'gst_avg': round(float(gst_avg), 1),
            'quiz_avg': round(float(quiz_avg), 1),
        }
    finally:
        db.close()
