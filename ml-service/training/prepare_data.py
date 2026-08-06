"""
Data extraction pipeline for ML model training.
Extracts data from PostgreSQL and prepares it for model training.
"""

import pandas as pd
from pathlib import Path
from sqlalchemy import text
from database import SessionLocal
from utils.feature_engineering import extract_user_features_df
from config import settings

DATA_DIR = Path(__file__).parent.parent / "data"


def prepare_all_data():
    """Extract all data from PostgreSQL and save as parquet files."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    db = SessionLocal()
    try:
        # Users
        users = pd.read_sql(text("""
            SELECT id, email, name, xp, level, streak, role,
                   "lastActiveAt", "createdAt"
            FROM users
        """), db)
        users.to_parquet(DATA_DIR / "users.parquet")
        print(f"Extracted {len(users)} users")

        # ITR attempts
        itr_attempts = pd.read_sql(text("""
            SELECT pa.*, pc.difficulty, pc.category, pc."assessmentYear",
                   pc.title as case_title
            FROM practice_attempts pa
            JOIN practice_cases pc ON pa."caseId" = pc.id
        """), db)
        itr_attempts.to_parquet(DATA_DIR / "itr_attempts.parquet")
        print(f"Extracted {len(itr_attempts)} ITR attempts")

        # GST attempts
        gst_attempts = pd.read_sql(text("""
            SELECT ga.*, gpc.difficulty, gpc."returnType", gpc.title as case_title
            FROM gst_attempts ga
            JOIN gst_practice_cases gpc ON ga."caseId" = gpc.id
        """), db)
        gst_attempts.to_parquet(DATA_DIR / "gst_attempts.parquet")
        print(f"Extracted {len(gst_attempts)} GST attempts")

        # Quiz attempts
        quiz_attempts = pd.read_sql(text("""
            SELECT qa.*, qq.category, qq.difficulty, qq.module
            FROM quiz_attempts qa
            JOIN quiz_questions qq ON qa."questionId" = qq.id
        """), db)
        quiz_attempts.to_parquet(DATA_DIR / "quiz_attempts.parquet")
        print(f"Extracted {len(quiz_attempts)} quiz attempts")

        # Practice cases
        cases = pd.read_sql(text("""
            SELECT * FROM practice_cases WHERE "isPublished" = true
        """), db)
        cases.to_parquet(DATA_DIR / "practice_cases.parquet")
        print(f"Extracted {len(cases)} practice cases")

        # GST cases
        gst_cases = pd.read_sql(text("""
            SELECT * FROM gst_practice_cases WHERE "isPublished" = true
        """), db)
        gst_cases.to_parquet(DATA_DIR / "gst_cases.parquet")
        print(f"Extracted {len(gst_cases)} GST cases")

    finally:
        db.close()

    # Extract user features
    print("Computing user features...")
    features_df = extract_user_features_df()
    if not features_df.empty:
        features_df.to_parquet(DATA_DIR / "user_features.parquet")
        print(f"Computed features for {len(features_df)} users")
    else:
        print("No user features computed (no data)")

    print(f"\nData saved to {DATA_DIR}/")
    return features_df


if __name__ == "__main__":
    prepare_all_data()
