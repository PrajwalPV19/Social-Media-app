"""
AI Router - all /ai/* endpoints.
Requires a shared secret header for service-to-service calls from Next.js.
"""
from fastapi import APIRouter, Depends, HTTPException, Header
from app.models import (
    IdeasRequest, TitlesRequest, RewriteRequest,
    GrammarRequest, ContinueRequest, SummarizeRequest, FeedbackRequest,
    AIResponse
)
from app import gemini_service
from app.config import settings
import logging
import hmac

logger = logging.getLogger(__name__)
router = APIRouter()


def verify_service_secret(x_service_secret: str = Header(...)):
    """Verify the shared service-to-service secret from Next.js."""
    if not settings.ai_service_secret:
        raise HTTPException(
            status_code=503,
            detail="AI service secret is not configured",
        )
    if not hmac.compare_digest(x_service_secret, settings.ai_service_secret):
        raise HTTPException(status_code=401, detail="Unauthorized")
    return x_service_secret


@router.post("/ideas", response_model=AIResponse)
async def generate_ideas(
    request: IdeasRequest,
    _: str = Depends(verify_service_secret),
):
    """Generate writing ideas and prompts for a topic."""
    try:
        return await gemini_service.generate_ideas(request)
    except Exception as e:
        logger.error(f"Ideas generation failed: {e}")
        raise HTTPException(status_code=503, detail="AI service temporarily unavailable")


@router.post("/titles", response_model=AIResponse)
async def generate_titles(
    request: TitlesRequest,
    _: str = Depends(verify_service_secret),
):
    """Suggest compelling titles for a draft or topic."""
    try:
        return await gemini_service.generate_titles(request)
    except Exception as e:
        logger.error(f"Title generation failed: {e}")
        raise HTTPException(status_code=503, detail="AI service temporarily unavailable")


@router.post("/rewrite", response_model=AIResponse)
async def rewrite_text(
    request: RewriteRequest,
    _: str = Depends(verify_service_secret),
):
    """Rewrite selected text with optional tone adjustment."""
    try:
        return await gemini_service.rewrite_text(request)
    except Exception as e:
        logger.error(f"Rewrite failed: {e}")
        raise HTTPException(status_code=503, detail="AI service temporarily unavailable")


@router.post("/grammar", response_model=AIResponse)
async def improve_grammar(
    request: GrammarRequest,
    _: str = Depends(verify_service_secret),
):
    """Correct grammar and improve text quality."""
    try:
        return await gemini_service.improve_grammar(request)
    except Exception as e:
        logger.error(f"Grammar check failed: {e}")
        raise HTTPException(status_code=503, detail="AI service temporarily unavailable")


@router.post("/continue", response_model=AIResponse)
async def continue_story(
    request: ContinueRequest,
    _: str = Depends(verify_service_secret),
):
    """Suggest a continuation for a story passage."""
    try:
        return await gemini_service.continue_story(request)
    except Exception as e:
        logger.error(f"Story continuation failed: {e}")
        raise HTTPException(status_code=503, detail="AI service temporarily unavailable")


@router.post("/summarize", response_model=AIResponse)
async def summarize_article(
    request: SummarizeRequest,
    _: str = Depends(verify_service_secret),
):
    """Summarize a long-form article."""
    try:
        return await gemini_service.summarize_article(request)
    except Exception as e:
        logger.error(f"Summarization failed: {e}")
        raise HTTPException(status_code=503, detail="AI service temporarily unavailable")


@router.post("/feedback", response_model=AIResponse)
async def provide_feedback(
    request: FeedbackRequest,
    _: str = Depends(verify_service_secret),
):
    """Provide writing feedback on a draft."""
    try:
        return await gemini_service.provide_feedback(request)
    except Exception as e:
        logger.error(f"Feedback generation failed: {e}")
        raise HTTPException(status_code=503, detail="AI service temporarily unavailable")
