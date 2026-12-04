"""
Pydantic models for AI request/response payloads.
"""
from pydantic import BaseModel, Field
from typing import List, Optional
from enum import Enum


class AITask(str, Enum):
    ideas = "ideas"
    titles = "titles"
    rewrite = "rewrite"
    grammar = "grammar"
    continue_story = "continue"
    summarize = "summarize"
    feedback = "feedback"


class IdeasRequest(BaseModel):
    topic: str = Field(..., min_length=3, max_length=500)
    genre: Optional[str] = Field(None, max_length=100)
    audience: Optional[str] = Field(None, max_length=100)


class TitlesRequest(BaseModel):
    draft_or_topic: str = Field(..., min_length=10, max_length=2000)
    count: int = Field(default=5, ge=1, le=10)


class RewriteRequest(BaseModel):
    text: str = Field(..., min_length=10, max_length=3000)
    tone: Optional[str] = Field(None, max_length=100, description="e.g. formal, casual, poetic, concise")


class GrammarRequest(BaseModel):
    text: str = Field(..., min_length=5, max_length=3000)


class ContinueRequest(BaseModel):
    passage: str = Field(..., min_length=20, max_length=3000)


class SummarizeRequest(BaseModel):
    article_text: str = Field(..., min_length=50, max_length=10000)


class FeedbackRequest(BaseModel):
    draft: str = Field(..., min_length=50, max_length=10000)


class AIResponse(BaseModel):
    task: str
    results: List[str]
    model: str


class AIErrorResponse(BaseModel):
    error: str
    task: str

