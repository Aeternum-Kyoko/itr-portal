"""
Train student clustering model (K-Means + DBSCAN).
Clusters students by learning behavior and skill profile.
"""

import numpy as np
import pandas as pd
import joblib
from pathlib import Path
from sklearn.cluster import KMeans, DBSCAN
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import silhouette_score
from config import settings

CLUSTER_MODEL_PATH = Path(settings.model_dir) / "student_clusters.pkl"
SCALER_PATH = Path(settings.model_dir) / "cluster_scaler.pkl"

FEATURE_COLS = [
    'total_attempts', 'avg_score', 'avg_time_taken', 'score_slope', 'time_slope',
    'itr_avg', 'gst_avg', 'quiz_accuracy',
    'skill_income_classification', 'skill_deduction_classification',
    'skill_tax_calculation', 'skill_regime_optimization',
    'skill_gst_supplies', 'skill_gst_itc', 'skill_gst_reconciliation',
    'streak_days', 'days_active', 'cases_per_week', 'xp_per_week',
    'last_active_days_ago', 'abandonment_rate',
    'beginner_pct', 'intermediate_pct', 'advanced_pct', 'level',
]

MAX_CLUSTERS = 8
MIN_CLUSTERS = 3


def find_optimal_k(X: np.ndarray) -> int:
    """Find optimal number of clusters using silhouette score."""
    best_k = MIN_CLUSTERS
    best_score = -1

    n_samples = X.shape[0]
    max_k = min(MAX_CLUSTERS, n_samples - 1)

    for k in range(MIN_CLUSTERS, max_k + 1):
        kmeans = KMeans(n_clusters=k, random_state=42, n_init=10)
        labels = kmeans.fit_predict(X)
        if len(set(labels)) < 2:
            continue
        score = silhouette_score(X, labels)
        print(f"  K={k}: silhouette score = {score:.4f}")
        if score > best_score:
            best_score = score
            best_k = k

    print(f"\nOptimal K = {best_k} (silhouette = {best_score:.4f})")
    return best_k


def train_clusters():
    """Train the student clustering model."""
    from training.prepare_data import prepare_all_data

    print("=== Training Student Clustering Model ===\n")

    df = prepare_all_data()

    if df.empty or len(df) < settings.min_users_for_ml:
        print(f"Not enough users for clustering ({len(df)} < {settings.min_users_for_ml}).")
        print("Using heuristic clustering. Run again after more users have data.")
        return

    X = df[FEATURE_COLS].fillna(0).values.astype(np.float32)
    print(f"Training data: {X.shape[0]} samples, {X.shape[1]} features")

    # Scale features
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    # Find optimal K
    print("\nFinding optimal number of clusters...")
    optimal_k = find_optimal_k(X_scaled)

    # Train K-Means
    print(f"\nTraining K-Means with K={optimal_k}...")
    kmeans = KMeans(n_clusters=optimal_k, random_state=42, n_init=10)
    labels = kmeans.fit_predict(X_scaled)

    # Print cluster statistics
    print("\nCluster distribution:")
    for i in range(optimal_k):
        mask = labels == i
        count = mask.sum()
        avg_score = df[mask]['avg_score'].mean() if count > 0 else 0
        avg_xp = df[mask]['xp'].mean() if count > 0 else 0
        print(f"  Cluster {i}: {count} users, avg_score={avg_score:.1f}, avg_xp={avg_xp:.0f}")

    # Save model
    joblib.dump(kmeans, str(CLUSTER_MODEL_PATH))
    joblib.dump(scaler, str(SCALER_PATH))
    print(f"\nModel saved to {CLUSTER_MODEL_PATH}")
    print(f"Scaler saved to {SCALER_PATH}")


if __name__ == "__main__":
    train_clusters()
