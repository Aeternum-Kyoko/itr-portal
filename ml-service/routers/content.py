"""
Content Generation router.
Endpoints for AI-powered quiz, case, explanation, and hint generation.
"""

from fastapi import APIRouter, HTTPException
from models.content_generator import (
    generate_quiz_questions, generate_case_variation,
    generate_personalized_explanation, generate_hint,
)
from utils.data_schemas import (
    GenerateQuizRequest, GenerateQuizResponse,
    GenerateCaseRequest, GenerateCaseResponse,
    GenerateExplanationRequest, GenerateExplanationResponse,
    GenerateHintRequest, GenerateHintResponse,
    AIContentListResponse, ApproveContentRequest,
)
from database import SessionLocal
from sqlalchemy import text

router = APIRouter()


@router.post("/generate-quiz", response_model=GenerateQuizResponse)
async def generate_quiz(req: GenerateQuizRequest):
    """Generate quiz questions using NLP or LLM."""
    try:
        result = generate_quiz_questions(
            count=req.count,
            module=req.module,
            category=req.category,
            difficulty=req.difficulty,
            use_llm=req.use_llm,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/generate-case", response_model=GenerateCaseResponse)
async def generate_case(req: GenerateCaseRequest):
    """Generate practice case variations."""
    try:
        result = generate_case_variation(
            base_case_id=req.base_case_id,
            module=req.module,
            difficulty=req.difficulty,
            count=req.count,
            use_llm=req.use_llm,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/generate-explanation", response_model=GenerateExplanationResponse)
async def generate_explanation(req: GenerateExplanationRequest):
    """Generate personalized explanation for a mistake."""
    try:
        result = generate_personalized_explanation(
            user_id=req.user_id,
            attempt_id=req.attempt_id,
            mistake_index=req.mistake_index,
            use_llm=req.use_llm,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/generate-hint", response_model=GenerateHintResponse)
async def generate_hint_endpoint(req: GenerateHintRequest):
    """Generate a hint for a filing wizard step."""
    try:
        result = generate_hint(
            wizard_step=req.wizard_step,
            case_id=req.case_id,
            user_id=req.user_id,
            current_data=req.current_data,
            use_llm=req.use_llm,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/ai-generated", response_model=AIContentListResponse)
async def list_ai_content(status: str = "PENDING", limit: int = 50):
    """List AI-generated content items (admin)."""
    db = SessionLocal()
    try:
        rows = db.execute(text("""
            SELECT id, type, status, content, "sourceModel",
                   "qualityScore", "createdAt"
            FROM ai_content
            WHERE status = :status
            ORDER BY "createdAt" DESC
            LIMIT :limit
        """), {"status": status, "limit": limit}).fetchall()

        items = []
        for row in rows:
            import json
            items.append({
                'id': row.id,
                'type': row.type,
                'status': row.status,
                'content': json.loads(row.content) if isinstance(row.content, str) else row.content,
                'source_model': row.sourceModel or 'unknown',
                'quality_score': float(row.qualityScore) if row.qualityScore else None,
                'created_at': str(row.createdAt) if row.createdAt else '',
            })

        return {'items': items, 'total': len(items)}
    except Exception as e:
        # Table might not exist yet
        return {'items': [], 'total': 0}
    finally:
        db.close()


@router.post("/{content_id}/approve")
async def approve_content(content_id: str, req: ApproveContentRequest):
    """Approve AI-generated content (admin)."""
    db = SessionLocal()
    try:
        db.execute(text("""
            UPDATE ai_content SET status = 'APPROVED', "reviewedAt" = NOW()
            WHERE id = :id
        """), {"id": content_id})
        db.commit()
        return {"status": "ok", "message": "Content approved"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()


@router.post("/{content_id}/reject")
async def reject_content(content_id: str, req: ApproveContentRequest):
    """Reject AI-generated content (admin)."""
    db = SessionLocal()
    try:
        db.execute(text("""
            UPDATE ai_content SET status = 'REJECTED', "reviewedAt" = NOW()
            WHERE id = :id
        """), {"id": content_id})
        db.commit()
        return {"status": "ok", "message": "Content rejected"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()
