"""
Configuration for the ML microservice.
Reads from environment variables with sensible defaults.
"""

from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    # Service
    app_name: str = "ITR Portal ML Service"
    debug: bool = True

    # Database (same PostgreSQL as Express backend)
    database_url: str = "postgresql://postgres:postgres@localhost:5432/itr_portal"

    # ML Service port
    port: int = 8000

    # Model storage
    model_dir: str = str(Path(__file__).parent / "models_store")

    # LLM configuration (optional)
    llm_provider: str = "none"  # "openai", "gemini", "none"
    llm_api_key: str = ""
    llm_model: str = "gpt-4o"  # or "gemini-pro"

    # Training thresholds
    min_users_for_ml: int = 50  # Use rule-based fallback below this
    model_version: str = "1.0.0"

    class Config:
        env_file = ".env"
        env_prefix = "ML_"


settings = Settings()

# Ensure model directory exists
Path(settings.model_dir).mkdir(parents=True, exist_ok=True)
