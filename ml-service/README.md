# ML Service — CAOS AI Microservice

FastAPI + Python + scikit-learn + PyTorch

## Quick Start

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -m spacy download en_core_web_sm
uvicorn main:app --reload --port 8000
```

Service runs on `http://localhost:8000`

## Structure

- `main.py` — FastAPI app entry point
- `config.py` — Settings (DB, LLM, model paths)
- `database.py` — SQLAlchemy connection
- `routers/` — API routes (adaptive, prediction, content, analytics)
- `models/` — ML model implementations (gradient boosting, neural net, clustering)
- `nlp/` — NLP utilities (entity extraction, explanation generation)
- `llm/` — LLM integration (OpenAI/Gemini, with fallback)
- `training/` — Model training scripts
- `utils/` — Data schemas, feature engineering, metrics
- `tests/` — Pytest tests

## Key Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /health` | Health check |
| `GET /adaptive/difficulty/{user_id}` | Recommend difficulty |
| `GET /adaptive/next-cases/{user_id}` | Next best cases |
| `GET /prediction/score/{user_id}/{case_id}` | Predict score |
| `GET /prediction/exam-readiness/{user_id}` | Exam readiness score |
| `GET /analytics/clusters` | User clustering |
| `GET /analytics/at-risk` | At-risk users |

## Environment

Create `.env`:
```
ML_DATABASE_URL=postgresql://itr_user:itr_password@localhost:5432/itr_portal
ML_LLM_PROVIDER=none
ML_CORS_ORIGINS=http://localhost:3000,http://localhost:5000
```

**Note:** This service is non-critical. The app works without it (rule-based fallback).
