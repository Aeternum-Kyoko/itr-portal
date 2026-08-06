"""
Train performance prediction model (PyTorch multi-task neural network).
Predicts: score, pass/fail, time, topic difficulty.
"""

import numpy as np
import pandas as pd
import torch
import torch.nn as nn
import joblib
from pathlib import Path
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from torch.utils.data import Dataset, DataLoader
from config import settings

MODEL_PATH = Path(settings.model_dir) / "performance_predictor.pt"
SCALER_PATH = Path(settings.model_dir) / "predictor_scaler.pkl"

INPUT_DIM = 25
HIDDEN_DIM = 128
NUM_SKILLS = 7
BATCH_SIZE = 64
EPOCHS = 100
LR = 0.001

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

SKILL_COLS = [
    'skill_income_classification', 'skill_deduction_classification',
    'skill_tax_calculation', 'skill_regime_optimization',
    'skill_gst_supplies', 'skill_gst_itc', 'skill_gst_reconciliation',
]


class AttemptDataset(Dataset):
    """Dataset for multi-task learning from attempt history."""

    def __init__(self, features: np.ndarray, scores: np.ndarray,
                 pass_labels: np.ndarray, times: np.ndarray, topics: np.ndarray):
        self.features = torch.FloatTensor(features)
        self.scores = torch.FloatTensor(scores)
        self.pass_labels = torch.LongTensor(pass_labels)
        self.times = torch.FloatTensor(times)
        self.topics = torch.FloatTensor(topics)

    def __len__(self):
        return len(self.features)

    def __getitem__(self, idx):
        return {
            'features': self.features[idx],
            'score': self.scores[idx],
            'pass_label': self.pass_labels[idx],
            'time': self.times[idx],
            'topics': self.topics[idx],
        }


class MultiTaskNN(nn.Module):
    def __init__(self, input_dim=INPUT_DIM, hidden_dim=HIDDEN_DIM):
        super().__init__()
        self.shared = nn.Sequential(
            nn.Linear(input_dim, hidden_dim),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.ReLU(),
            nn.Dropout(0.2),
        )
        self.score_head = nn.Sequential(
            nn.Linear(hidden_dim // 2, 32), nn.ReLU(), nn.Linear(32, 1))
        self.pass_head = nn.Sequential(
            nn.Linear(hidden_dim // 2, 32), nn.ReLU(), nn.Linear(32, 2))
        self.time_head = nn.Sequential(
            nn.Linear(hidden_dim // 2, 32), nn.ReLU(), nn.Linear(32, 1))
        self.topic_head = nn.Sequential(
            nn.Linear(hidden_dim // 2, 32), nn.ReLU(), nn.Linear(32, NUM_SKILLS))

    def forward(self, x):
        shared = self.shared(x)
        score = torch.sigmoid(self.score_head(shared)) * 100
        pass_logits = self.pass_head(shared)
        time = torch.relu(self.time_head(shared))
        topics = torch.sigmoid(self.topic_head(shared)) * 100
        return score, pass_logits, time, topics


def _compute_features_up_to(user_id: str, cutoff_date, all_itr: pd.DataFrame,
                             all_gst: pd.DataFrame, all_quiz: pd.DataFrame,
                             user_row: pd.Series) -> dict:
    """
    Compute user features using only data up to a cutoff date.
    This prevents data leakage by excluding future attempts from feature computation.
    """
    # Filter attempts to only those before the cutoff
    itr_before = all_itr[all_itr['userId'] == user_id]
    if not itr_before.empty and 'completedAt' in itr_before.columns:
        itr_before = itr_before[itr_before['completedAt'] <= cutoff_date]

    gst_before = all_gst[all_gst['userId'] == user_id]
    if not gst_before.empty and 'completedAt' in gst_before.columns:
        gst_before = gst_before[gst_before['completedAt'] <= cutoff_date]

    quiz_before = all_quiz[all_quiz['userId'] == user_id]
    if not quiz_before.empty and 'createdAt' in quiz_before.columns:
        quiz_before = quiz_before[quiz_before['createdAt'] <= cutoff_date]

    # Empty progress df — not available historically
    empty_progress = pd.DataFrame()

    from utils.feature_engineering import _compute_user_features
    return _compute_user_features(user_id, user_row, itr_before, gst_before,
                                   quiz_before, empty_progress)


def prepare_training_data():
    """Prepare training data from attempt history.
    Computes features at the time of each attempt to avoid data leakage.
    """
    from database import SessionLocal
    from sqlalchemy import text

    db = SessionLocal()
    try:
        # Get all completed ITR attempts
        itr = pd.read_sql(text("""
            SELECT pa."userId", pa."totalScore", pa."timeTakenSeconds",
                   pa."completedAt", pa.status
            FROM practice_attempts pa
            WHERE pa.status = 'COMPLETED'
        """), db)

        # Get all completed GST attempts
        gst = pd.read_sql(text("""
            SELECT ga."userId", ga."totalScore", ga."timeTakenSeconds",
                   ga."completedAt", ga.status
            FROM gst_attempts ga
            WHERE ga.status = 'COMPLETED'
        """), db)

        # Get all quiz attempts (for historical feature computation)
        quiz = pd.read_sql(text("""
            SELECT "userId", "isCorrect", "timeTakenSec", "createdAt"
            FROM quiz_attempts
        """), db)

        # Get all users
        users = pd.read_sql(text("""
            SELECT id, email, name, xp, level, streak,
                   "lastActiveAt", "createdAt"
            FROM users WHERE role = 'STUDENT'
        """), db)
    finally:
        db.close()

    # Combine ITR and GST attempts
    itr['module'] = 'ITR'
    gst['module'] = 'GST'
    all_attempts = pd.concat([itr.rename(columns={'totalScore': 'score', 'timeTakenSeconds': 'time'}),
                               gst.rename(columns={'totalScore': 'score', 'timeTakenSeconds': 'time'})],
                              ignore_index=True)

    if all_attempts.empty:
        return None, None, None, None, None

    # Sort attempts by completion time so we compute features chronologically
    all_attempts = all_attempts.sort_values('completedAt').reset_index(drop=True)

    # For each attempt, compute user features using only data BEFORE that attempt
    features_list = []
    for _, attempt in all_attempts.iterrows():
        user_id = attempt['userId']
        cutoff = attempt['completedAt']

        user_row = users[users['id'] == user_id]
        if user_row.empty:
            continue
        user_row = user_row.iloc[0]

        feat = _compute_features_up_to(user_id, cutoff, itr, gst, quiz, user_row)
        feat['attempt_score'] = attempt['score']
        feat['attempt_time'] = attempt['time']
        features_list.append(feat)

    if not features_list:
        return None, None, None, None, None

    merged = pd.DataFrame(features_list)

    # Prepare arrays
    X = merged[FEATURE_COLS].fillna(0).values.astype(np.float32)
    scores = merged['attempt_score'].fillna(0).values.astype(np.float32) / 100  # Normalize to 0-1
    pass_labels = (merged['attempt_score'] >= 50).astype(int).values
    times = merged['attempt_time'].fillna(900).values.astype(np.float32) / 60  # Minutes
    topics = merged[SKILL_COLS].fillna(0).values.astype(np.float32) / 100  # Normalize to 0-1

    return X, scores, pass_labels, times, topics


def train_predictor():
    """Train the performance prediction model."""
    print("=== Training Performance Predictor (PyTorch) ===\n")

    X, scores, pass_labels, times, topics = prepare_training_data()

    if X is None or len(X) < settings.min_users_for_ml:
        print(f"Not enough data for training ({0 if X is None else len(X)} samples).")
        print("Using heuristic fallback. Run again after more data is collected.")
        return

    print(f"Training data: {len(X)} samples")

    # Split
    X_train, X_test, idx_train, idx_test = train_test_split(
        np.arange(len(X)), test_size=0.15, random_state=42
    )

    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X[X_train])
    X_test_scaled = scaler.transform(X[X_test])

    # Create datasets
    train_ds = AttemptDataset(
        X_train_scaled, scores[X_train], pass_labels[X_train],
        times[X_train], topics[X_train]
    )
    test_ds = AttemptDataset(
        X_test_scaled, scores[X_test], pass_labels[X_test],
        times[X_test], topics[X_test]
    )

    train_loader = DataLoader(train_ds, batch_size=BATCH_SIZE, shuffle=True)
    test_loader = DataLoader(test_ds, batch_size=BATCH_SIZE, shuffle=False)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model = MultiTaskNN().to(device)

    # Loss functions
    score_loss_fn = nn.MSELoss()
    pass_loss_fn = nn.CrossEntropyLoss()
    time_loss_fn = nn.MSELoss()
    topic_loss_fn = nn.BCELoss()

    optimizer = torch.optim.Adam(model.parameters(), lr=LR, weight_decay=1e-5)
    scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(optimizer, patience=10, factor=0.5)

    # Training loop
    best_val_loss = float('inf')
    patience_counter = 0
    patience = 15

    for epoch in range(EPOCHS):
        # Train
        model.train()
        train_loss = 0
        for batch in train_loader:
            x = batch['features'].to(device)
            s = batch['score'].to(device).unsqueeze(1)
            p = batch['pass_label'].to(device)
            t = batch['time'].to(device).unsqueeze(1)
            top = batch['topics'].to(device) / 100  # Normalize to 0-1 for BCE

            optimizer.zero_grad()
            pred_s, pred_p, pred_t, pred_top = model(x)

            # Scale score to 0-1 for loss
            loss_s = score_loss_fn(pred_s / 100, s)
            loss_p = pass_loss_fn(pred_p, p)
            loss_t = time_loss_fn(pred_t, t)
            loss_top = topic_loss_fn(pred_top / 100, top)

            loss = loss_s + loss_p + 0.5 * loss_t + 0.3 * loss_top
            loss.backward()
            optimizer.step()
            train_loss += loss.item()

        train_loss /= len(train_loader)

        # Validate
        model.eval()
        val_loss = 0
        with torch.no_grad():
            for batch in test_loader:
                x = batch['features'].to(device)
                s = batch['score'].to(device).unsqueeze(1)
                p = batch['pass_label'].to(device)
                t = batch['time'].to(device).unsqueeze(1)
                top = batch['topics'].to(device) / 100

                pred_s, pred_p, pred_t, pred_top = model(x)
                loss_s = score_loss_fn(pred_s / 100, s)
                loss_p = pass_loss_fn(pred_p, p)
                loss_t = time_loss_fn(pred_t, t)
                loss_top = topic_loss_fn(pred_top / 100, top)
                loss = loss_s + loss_p + 0.5 * loss_t + 0.3 * loss_top
                val_loss += loss.item()

        val_loss /= len(test_loader)
        scheduler.step(val_loss)

        if (epoch + 1) % 10 == 0:
            print(f"Epoch {epoch+1}/{EPOCHS} — Train Loss: {train_loss:.4f}, Val Loss: {val_loss:.4f}")

        # Early stopping
        if val_loss < best_val_loss:
            best_val_loss = val_loss
            patience_counter = 0
            # Save best model
            torch.save(model.state_dict(), str(MODEL_PATH))
        else:
            patience_counter += 1
            if patience_counter >= patience:
                print(f"Early stopping at epoch {epoch+1}")
                break

    # Save scaler
    joblib.dump(scaler, str(SCALER_PATH))
    print(f"\nModel saved to {MODEL_PATH}")
    print(f"Scaler saved to {SCALER_PATH}")
    print(f"Best validation loss: {best_val_loss:.4f}")


if __name__ == "__main__":
    train_predictor()
