"""
Train adaptive difficulty model (Gradient Boosting Classifier).
Predicts the optimal difficulty level for a user based on their features.
"""

import numpy as np
import pandas as pd
import joblib
from pathlib import Path
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score
from config import settings

MODEL_PATH = Path(settings.model_dir) / "adaptive_difficulty.pkl"
SCALER_PATH = Path(settings.model_dir) / "adaptive_scaler.pkl"

DIFFICULTIES = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED']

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


def create_training_labels(df: pd.DataFrame) -> pd.Series:
    """Create training labels from user features."""
    labels = []
    for _, row in df.iterrows():
        avg = row.get('avg_score', 0)
        total = row.get('total_attempts', 0)
        beg_avg = row.get('beginner_avg', 0)
        int_avg = row.get('intermediate_avg', 0)
        adv_avg = row.get('advanced_avg', 0)
        beg_count = row.get('beginner_completed', 0)
        int_count = row.get('intermediate_completed', 0)
        adv_count = row.get('advanced_completed', 0)

        if total == 0 or (total < 3 and avg < 50):
            labels.append('BEGINNER')
        elif beg_count >= 3 and beg_avg >= 85 and int_count == 0:
            labels.append('INTERMEDIATE')
        elif int_count >= 3 and int_avg >= 85 and adv_count == 0:
            labels.append('ADVANCED')
        elif avg > 90 and adv_count > 0:
            labels.append('ADVANCED')
        elif avg > 90 and int_count > 0:
            labels.append('ADVANCED')
        elif avg > 90:
            labels.append('INTERMEDIATE')
        elif avg < 50 and adv_count > 0:
            labels.append('INTERMEDIATE')
        elif avg < 50 and int_count > 0:
            labels.append('BEGINNER')
        elif adv_count > 0:
            labels.append('ADVANCED')
        elif int_count > 0:
            labels.append('INTERMEDIATE')
        else:
            labels.append('BEGINNER')

    return pd.Series(labels, index=df.index)


def train_adaptive_model():
    """Train the adaptive difficulty model."""
    from training.prepare_data import prepare_all_data

    print("=== Training Adaptive Difficulty Model ===\n")

    # Prepare data
    df = prepare_all_data()

    if df.empty or len(df) < settings.min_users_for_ml:
        print(f"Not enough users for ML training ({len(df)} < {settings.min_users_for_ml}).")
        print("Using rule-based fallback. Run again after more users have data.")
        return

    # Create labels
    y = create_training_labels(df)
    X = df[FEATURE_COLS].fillna(0).values.astype(np.float32)

    print(f"Training data: {len(X)} samples")
    print(f"Label distribution: {y.value_counts().to_dict()}")

    # Check if we have enough samples per class
    min_samples_per_class = y.value_counts().min()
    if min_samples_per_class < 2:
        print(f"Warning: Some classes have < 2 samples. Need more data.")
        return

    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y if min_samples_per_class >= 2 else None
    )

    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # Train model
    model = GradientBoostingClassifier(
        n_estimators=100,
        max_depth=3,
        learning_rate=0.1,
        random_state=42,
    )
    model.fit(X_train_scaled, y_train)

    # Evaluate
    y_pred = model.predict(X_test_scaled)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"\nAccuracy: {accuracy:.3f}")
    print(f"\nClassification Report:\n{classification_report(y_test, y_pred)}")

    # Save model
    joblib.dump(model, str(MODEL_PATH))
    joblib.dump(scaler, str(SCALER_PATH))
    print(f"\nModel saved to {MODEL_PATH}")
    print(f"Scaler saved to {SCALER_PATH}")


if __name__ == "__main__":
    train_adaptive_model()
