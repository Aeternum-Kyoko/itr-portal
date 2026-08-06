"""
Model evaluation metrics for ML models.
"""

import numpy as np
from typing import Optional


def mean_absolute_error(y_true: list, y_pred: list) -> float:
    """Compute MAE."""
    if not y_true or not y_pred:
        return 0.0
    return float(np.mean(np.abs(np.array(y_true) - np.array(y_pred))))


def root_mean_squared_error(y_true: list, y_pred: list) -> float:
    """Compute RMSE."""
    if not y_true or not y_pred:
        return 0.0
    return float(np.sqrt(np.mean((np.array(y_true) - np.array(y_pred)) ** 2)))


def r2_score(y_true: list, y_pred: list) -> float:
    """Compute R² score."""
    if not y_true or not y_pred:
        return 0.0
    y_true = np.array(y_true)
    y_pred = np.array(y_pred)
    ss_res = np.sum((y_true - y_pred) ** 2)
    ss_tot = np.sum((y_true - np.mean(y_true)) ** 2)
    if ss_tot == 0:
        return 0.0
    return float(1 - ss_res / ss_tot)


def accuracy(y_true: list, y_pred: list) -> float:
    """Compute classification accuracy."""
    if not y_true or not y_pred:
        return 0.0
    correct = sum(1 for t, p in zip(y_true, y_pred) if t == p)
    return correct / len(y_true)


def within_tolerance(y_true: list, y_pred: list, tolerance: float = 15.0) -> float:
    """Percentage of predictions within tolerance of actual."""
    if not y_true or not y_pred:
        return 0.0
    within = sum(1 for t, p in zip(y_true, y_pred) if abs(t - p) <= tolerance)
    return within / len(y_true)


def silhouette_score_estimate(features: np.ndarray, labels: np.ndarray) -> Optional[float]:
    """Estimate silhouette score for clustering quality."""
    try:
        from sklearn.metrics import silhouette_score
        if len(set(labels)) < 2:
            return 0.0
        return float(silhouette_score(features, labels))
    except Exception:
        return 0.0
