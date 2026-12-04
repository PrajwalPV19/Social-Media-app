"""
Unit tests for the QUILLORA AI Service (FastAPI + Gemini).
Tests cover:
  - Health endpoint
  - Authentication (service secret)
  - All 7 AI tool endpoints with validation
  - Error handling
"""
import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch, MagicMock
import os

# Set env before importing app
os.environ["GEMINI_API_KEY"] = "test-key-for-unit-tests"
os.environ["AI_SERVICE_SECRET"] = "test-secret-123"
os.environ["AI_MODEL"] = "gemini-2.5-flash"
os.environ["CORS_ORIGINS"] = "http://localhost:3000"

from app.main import app

client = TestClient(app)
VALID_HEADERS = {"X-Service-Secret": "test-secret-123"}
INVALID_HEADERS = {"X-Service-Secret": "wrong-secret"}


# ─── Health Endpoint ──────────────────────────────────────────────────────────

class TestHealthEndpoint:
    def test_health_check_returns_ok(self):
        res = client.get("/health")
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "ok"
        assert data["service"] == "QUILLORA AI Service"


# ─── Authentication ───────────────────────────────────────────────────────────

class TestAuthentication:
    def test_missing_secret_returns_422(self):
        res = client.post("/ai/ideas", json={"topic": "test"})
        assert res.status_code == 422  # Missing required header

    def test_invalid_secret_returns_401(self):
        res = client.post(
            "/ai/ideas",
            json={"topic": "test topic here"},
            headers=INVALID_HEADERS,
        )
        assert res.status_code == 401

    def test_valid_secret_passes_auth(self):
        """With valid secret, request should reach the handler (may fail at Gemini, but passes auth)."""
        with patch("app.gemini_service.genai") as mock_genai:
            mock_model = MagicMock()
            mock_model.generate_content.return_value = MagicMock(
                text="1. Test idea one\n2. Test idea two"
            )
            mock_genai.GenerativeModel.return_value = mock_model
            res = client.post(
                "/ai/ideas",
                json={"topic": "creativity in writing"},
                headers=VALID_HEADERS,
            )
            assert res.status_code == 200


# ─── Input Validation ─────────────────────────────────────────────────────────

class TestInputValidation:
    def test_ideas_requires_topic(self):
        res = client.post("/ai/ideas", json={}, headers=VALID_HEADERS)
        assert res.status_code == 422

    def test_ideas_topic_too_short(self):
        res = client.post(
            "/ai/ideas", json={"topic": "ab"}, headers=VALID_HEADERS
        )
        assert res.status_code == 422

    def test_titles_requires_draft(self):
        res = client.post("/ai/titles", json={}, headers=VALID_HEADERS)
        assert res.status_code == 422

    def test_titles_draft_too_short(self):
        res = client.post(
            "/ai/titles",
            json={"draft_or_topic": "short"},
            headers=VALID_HEADERS,
        )
        assert res.status_code == 422

    def test_rewrite_text_too_short(self):
        res = client.post(
            "/ai/rewrite", json={"text": "tiny"}, headers=VALID_HEADERS
        )
        assert res.status_code == 422

    def test_grammar_text_too_short(self):
        res = client.post(
            "/ai/grammar", json={"text": "hi"}, headers=VALID_HEADERS
        )
        assert res.status_code == 422

    def test_continue_passage_too_short(self):
        res = client.post(
            "/ai/continue", json={"passage": "too short"}, headers=VALID_HEADERS
        )
        assert res.status_code == 422

    def test_summarize_text_too_short(self):
        res = client.post(
            "/ai/summarize",
            json={"article_text": "too short text here"},
            headers=VALID_HEADERS,
        )
        assert res.status_code == 422

    def test_feedback_draft_too_short(self):
        res = client.post(
            "/ai/feedback",
            json={"draft": "too short draft here"},
            headers=VALID_HEADERS,
        )
        assert res.status_code == 422

    def test_titles_count_bounds(self):
        res = client.post(
            "/ai/titles",
            json={"draft_or_topic": "A long enough topic for title generation", "count": 20},
            headers=VALID_HEADERS,
        )
        assert res.status_code == 422

    def test_rewrite_with_valid_tone(self):
        with patch("app.gemini_service.genai") as mock_genai:
            mock_model = MagicMock()
            mock_model.generate_content.return_value = MagicMock(text="Rewritten text")
            mock_genai.GenerativeModel.return_value = mock_model
            res = client.post(
                "/ai/rewrite",
                json={"text": "This is a sufficiently long text for testing rewriting capabilities.", "tone": "formal"},
                headers=VALID_HEADERS,
            )
            assert res.status_code == 200


# ─── AI Tool Endpoints (mocked Gemini) ────────────────────────────────────────

def _mock_gemini_response(text):
    """Create a patched context where Gemini returns the given text."""
    mock_genai = patch("app.gemini_service.genai")
    mock = mock_genai.start()
    mock_model = MagicMock()
    mock_model.generate_content.return_value = MagicMock(text=text)
    mock.GenerativeModel.return_value = mock_model
    return mock_genai


class TestIdeasEndpoint:
    def test_generate_ideas_success(self):
        ctx = _mock_gemini_response(
            "1. Write a story about AI learning to paint\n"
            "2. Explore the relationship between technology and creativity\n"
            "3. A poem about digital consciousness"
        )
        res = client.post(
            "/ai/ideas",
            json={"topic": "AI and creativity", "genre": "Science Fiction"},
            headers=VALID_HEADERS,
        )
        ctx.stop()
        assert res.status_code == 200
        data = res.json()
        assert data["task"] == "ideas"
        assert len(data["results"]) >= 1
        assert data["model"] == "gemini-2.5-flash"

    def test_generate_ideas_with_audience(self):
        ctx = _mock_gemini_response("1. Young readers exploring code\n2. Teen hackers story")
        res = client.post(
            "/ai/ideas",
            json={"topic": "Programming", "audience": "young adults"},
            headers=VALID_HEADERS,
        )
        ctx.stop()
        assert res.status_code == 200
        assert len(res.json()["results"]) >= 1


class TestTitlesEndpoint:
    def test_generate_titles_success(self):
        ctx = _mock_gemini_response(
            "1. The Art of Writing in an Intelligent Age\n"
            "2. When Creativity Meets Technology\n"
            "3. A New Chapter for Human Imagination"
        )
        res = client.post(
            "/ai/titles",
            json={"draft_or_topic": "An article about how AI is transforming creative writing processes"},
            headers=VALID_HEADERS,
        )
        ctx.stop()
        assert res.status_code == 200
        data = res.json()
        assert data["task"] == "titles"
        assert len(data["results"]) >= 1

    def test_generate_titles_custom_count(self):
        ctx = _mock_gemini_response("1. Title One\n2. Title Two\n3. Title Three")
        res = client.post(
            "/ai/titles",
            json={"draft_or_topic": "An article about poetry and modern life in the digital age", "count": 3},
            headers=VALID_HEADERS,
        )
        ctx.stop()
        assert res.status_code == 200
        assert len(res.json()["results"]) <= 3


class TestRewriteEndpoint:
    def test_rewrite_success(self):
        ctx = _mock_gemini_response("The meticulously crafted prose conveyed deeper meaning.")
        res = client.post(
            "/ai/rewrite",
            json={"text": "The writing was really good and had a lot of meaning in it."},
            headers=VALID_HEADERS,
        )
        ctx.stop()
        assert res.status_code == 200
        data = res.json()
        assert data["task"] == "rewrite"
        assert len(data["results"]) == 1


class TestGrammarEndpoint:
    def test_grammar_success(self):
        ctx = _mock_gemini_response("She has been writing for many years.")
        res = client.post(
            "/ai/grammar",
            json={"text": "She have been writting for many year."},
            headers=VALID_HEADERS,
        )
        ctx.stop()
        assert res.status_code == 200
        assert res.json()["task"] == "grammar"


class TestContinueEndpoint:
    def test_continue_story_success(self):
        ctx = _mock_gemini_response(
            "The door creaked open, revealing a corridor bathed in moonlight. "
            "She hesitated for a moment before stepping inside."
        )
        res = client.post(
            "/ai/continue",
            json={"passage": "The old mansion stood at the top of the hill, its windows dark and silent. Sarah reached for the doorknob."},
            headers=VALID_HEADERS,
        )
        ctx.stop()
        assert res.status_code == 200
        assert res.json()["task"] == "continue"


class TestSummarizeEndpoint:
    def test_summarize_success(self):
        long_text = (
            "Artificial intelligence has transformed various industries including healthcare, "
            "finance, and education. Machine learning algorithms can now detect diseases earlier, "
            "predict market trends, and personalize learning experiences. However, these advances "
            "also raise ethical concerns about privacy, bias, and job displacement. Researchers "
            "and policymakers must work together to ensure that AI benefits society while minimizing "
            "potential harms. The future of AI depends on responsible development and governance."
        )
        ctx = _mock_gemini_response("AI is transforming industries but raises ethical concerns.")
        res = client.post(
            "/ai/summarize",
            json={"article_text": long_text},
            headers=VALID_HEADERS,
        )
        ctx.stop()
        assert res.status_code == 200
        assert res.json()["task"] == "summarize"


class TestFeedbackEndpoint:
    def test_feedback_success(self):
        draft_text = (
            "The morning sun cast long shadows across the empty field. "
            "Birds sang their chorus while the wind rustled through the tall grass. "
            "It was a beautiful day, the kind of day that made you forget all your troubles. "
            "Sarah walked slowly, taking in every detail of the landscape around her."
        )
        ctx = _mock_gemini_response(
            "1. Clarity: The scene is well-described\n"
            "2. Engagement: Consider adding more sensory details\n"
            "3. Structure: The pacing is good"
        )
        res = client.post(
            "/ai/feedback",
            json={"draft": draft_text},
            headers=VALID_HEADERS,
        )
        ctx.stop()
        assert res.status_code == 200
        data = res.json()
        assert data["task"] == "feedback"
        assert len(data["results"]) >= 1


# ─── Error Handling ───────────────────────────────────────────────────────────

class TestErrorHandling:
    def test_gemini_api_failure_returns_503(self):
        with patch("app.gemini_service.genai") as mock_genai:
            mock_model = MagicMock()
            mock_model.generate_content.side_effect = Exception("Gemini API error")
            mock_genai.GenerativeModel.return_value = mock_model
            res = client.post(
                "/ai/ideas",
                json={"topic": "test topic for error handling"},
                headers=VALID_HEADERS,
            )
            assert res.status_code == 503
            assert "unavailable" in res.json()["detail"].lower()

    def test_unknown_endpoint_returns_404(self):
        res = client.post(
            "/ai/unknown_tool",
            json={"text": "test"},
            headers=VALID_HEADERS,
        )
        assert res.status_code in [404, 405, 422]


# ─── Response Format ──────────────────────────────────────────────────────────

class TestResponseFormat:
    def test_response_has_required_fields(self):
        ctx = _mock_gemini_response("1. Idea one\n2. Idea two")
        res = client.post(
            "/ai/ideas",
            json={"topic": "poetry and technology"},
            headers=VALID_HEADERS,
        )
        ctx.stop()
        data = res.json()
        assert "task" in data
        assert "results" in data
        assert "model" in data
        assert isinstance(data["results"], list)
        assert isinstance(data["task"], str)


# ─── CORS ──────────────────────────────────────────────────────────────────────

class TestCORS:
    def test_cors_allows_configured_origin(self):
        res = client.options(
            "/ai/ideas",
            headers={
                "Origin": "http://localhost:3000",
                "Access-Control-Request-Method": "POST",
            },
        )
        # Should not return a 403
        assert res.status_code in [200, 405]

