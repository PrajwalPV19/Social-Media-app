"""
Gemini API service for all AI writing operations.
"""
import google.generativeai as genai
from app.config import settings
from app.models import (
    IdeasRequest, TitlesRequest, RewriteRequest,
    GrammarRequest, ContinueRequest, SummarizeRequest, FeedbackRequest,
    AIResponse
)
from typing import List
import logging

logger = logging.getLogger(__name__)

genai.configure(api_key=settings.gemini_api_key)


FALLBACK_MODELS = [
    settings.ai_model,
    "gemini-3.5-flash-lite",
    "gemini-3.8-flash-lite",
    "gemini-3.5-flash",
]


def _generate_with_fallback(prompt: str):
    last_err = None
    for model_name in dict.fromkeys(FALLBACK_MODELS):  # preserve order, deduplicate
        try:
            model = genai.GenerativeModel(model_name)
            res = model.generate_content(prompt)
            return res, model_name
        except Exception as e:
            last_err = e
            logger.warning(f"Model {model_name} failed: {e}. Trying fallback...")
            continue
    raise last_err if last_err else RuntimeError("No model available")


def _get_model():
    return genai.GenerativeModel(settings.ai_model)


def _parse_list_response(text: str) -> List[str]:
    """Parse a numbered or bulleted list from Gemini output into a list of strings."""
    lines = text.strip().split("\n")
    results = []
    for line in lines:
        line = line.strip()
        if not line:
            continue
        # Strip list markers: 1. 2. - * •
        for prefix in ["1.", "2.", "3.", "4.", "5.", "6.", "7.", "8.", "9.", "10.", "-", "*", "•"]:
            if line.startswith(prefix):
                line = line[len(prefix):].strip()
                break
        if line:
            results.append(line)
    return results if results else [text.strip()]


async def generate_ideas(req: IdeasRequest) -> AIResponse:
    genre_part = f" in the {req.genre} genre" if req.genre else ""
    audience_part = f" for {req.audience}" if req.audience else ""
    prompt = (
        f"You are a creative writing mentor. Generate 5 unique and inspiring writing prompts "
        f"or ideas{genre_part}{audience_part} on the topic: '{req.topic}'. "
        "Format as a numbered list. Each idea should be 1-2 sentences, specific and imaginative."
    )
    response, used_model = _generate_with_fallback(prompt)
    results = _parse_list_response(response.text)
    return AIResponse(task="ideas", results=results[:7], model=used_model)


async def generate_titles(req: TitlesRequest) -> AIResponse:
    prompt = (
        f"You are a literary editor. Based on the following content or topic, "
        f"generate {req.count} compelling, memorable article or story titles. "
        "Format as a numbered list. Make each title distinct and evocative.\n\n"
        f"Content: {req.draft_or_topic}"
    )
    response, used_model = _generate_with_fallback(prompt)
    results = _parse_list_response(response.text)
    return AIResponse(task="titles", results=results[:req.count], model=used_model)


async def rewrite_text(req: RewriteRequest) -> AIResponse:
    tone_part = f" Rewrite in a {req.tone} tone." if req.tone else ""
    prompt = (
        f"You are a skilled editor.{tone_part} Rewrite the following passage to improve "
        "clarity, flow, and engagement while preserving the original meaning. "
        "Provide only the rewritten version without commentary.\n\n"
        f"Original:\n{req.text}"
    )
    response, used_model = _generate_with_fallback(prompt)
    return AIResponse(task="rewrite", results=[response.text.strip()], model=used_model)


async def improve_grammar(req: GrammarRequest) -> AIResponse:
    prompt = (
        "You are a copy editor. Correct all grammar, spelling, punctuation, and style issues "
        "in the following text. Preserve the author's voice and intent. "
        "Provide only the corrected text without commentary or explanation.\n\n"
        f"Text:\n{req.text}"
    )
    response, used_model = _generate_with_fallback(prompt)
    return AIResponse(task="grammar", results=[response.text.strip()], model=used_model)


async def continue_story(req: ContinueRequest) -> AIResponse:
    prompt = (
        "You are a creative fiction writer. Continue the following passage naturally, "
        "maintaining the same style, voice, and narrative direction. "
        "Write approximately 150-250 words as a continuation.\n\n"
        f"Passage:\n{req.passage}"
    )
    response, used_model = _generate_with_fallback(prompt)
    return AIResponse(task="continue", results=[response.text.strip()], model=used_model)


async def summarize_article(req: SummarizeRequest) -> AIResponse:
    prompt = (
        "You are a content summarizer. Provide a clear, concise summary of the following article "
        "in 3-5 sentences. Capture the main points and key insights.\n\n"
        f"Article:\n{req.article_text}"
    )
    response, used_model = _generate_with_fallback(prompt)
    return AIResponse(task="summarize", results=[response.text.strip()], model=used_model)


async def provide_feedback(req: FeedbackRequest) -> AIResponse:
    prompt = (
        "You are a writing coach. Provide constructive feedback on the following draft. "
        "Comment on: (1) Clarity and structure, (2) Engagement and flow, (3) Strengths, "
        "(4) Areas for improvement. Format as a numbered list of specific, actionable suggestions.\n\n"
        f"Draft:\n{req.draft}"
    )
    response, used_model = _generate_with_fallback(prompt)
    results = _parse_list_response(response.text)
    return AIResponse(task="feedback", results=results, model=used_model)

