"""
QUILLORA AI Service - FastAPI application
Powered by Google Gemini API
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import ai

app = FastAPI(
    title="QUILLORA AI Service",
    description="AI writing assistant powered by Google Gemini",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ai.router, prefix="/ai", tags=["AI Writing Tools"])


@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "QUILLORA AI Service"}

