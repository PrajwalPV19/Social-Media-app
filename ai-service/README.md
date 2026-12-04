# QUILLORA AI Service

Python FastAPI service providing AI writing tools powered by Google Gemini.

## Setup

```bash
cd ai-service
python -m venv venv
venv\Scripts\activate   # Windows
pip install -r requirements.txt
copy .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

## Running

```bash
python run.py
# or
uvicorn app.main:app --reload
```

API will be available at http://localhost:8000
Interactive docs: http://localhost:8000/docs

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/ai/ideas` | Generate writing ideas |
| POST | `/ai/titles` | Suggest article/story titles |
| POST | `/ai/rewrite` | Rewrite text with optional tone |
| POST | `/ai/grammar` | Improve grammar and style |
| POST | `/ai/continue` | Continue a story passage |
| POST | `/ai/summarize` | Summarize an article |
| POST | `/ai/feedback` | Provide writing feedback |

## Security

All endpoints require the `X-Service-Secret` header matching `AI_SERVICE_SECRET` in `.env`.
This prevents direct public access to the AI service.

