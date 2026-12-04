/**
 * Unit tests for the AI client module.
 * Tests the auth token injection and API call mechanism.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// Mock Firebase auth before importing the module
vi.mock("@/lib/firebase/client", () => ({
  auth: {
    currentUser: {
      getIdToken: vi.fn().mockResolvedValue("mock-firebase-token-123"),
    },
  },
  isFirebaseConfigured: true,
}));

// Must import after the mock is set up
import { aiTools } from "@/lib/ai/client";

describe("AI Client", () => {
  let fetchSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          task: "ideas",
          results: ["Test idea"],
          model: "gemini-2.5-flash",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
  });

  afterEach(() => {
    fetchSpy.mockRestore();
  });

  // ── Authorization ─────────────────────────────────────────────────────────

  it("sends Authorization Bearer token with every request", async () => {
    await aiTools.generateIdeas("test topic");

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [, options] = fetchSpy.mock.calls[0];
    const headers = options?.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer mock-firebase-token-123");
  });

  it("sends Content-Type application/json", async () => {
    await aiTools.generateIdeas("test topic");

    const [, options] = fetchSpy.mock.calls[0];
    const headers = options?.headers as Record<string, string>;
    expect(headers["Content-Type"]).toBe("application/json");
  });

  // ── Endpoint routing ─────────────────────────────────────────────────────

  it("calls /api/ai/ideas for generateIdeas", async () => {
    await aiTools.generateIdeas("poetry topic");
    expect(fetchSpy).toHaveBeenCalledWith("/api/ai/ideas", expect.anything());
  });

  it("calls /api/ai/titles for generateTitles", async () => {
    await aiTools.generateTitles("draft content");
    expect(fetchSpy).toHaveBeenCalledWith("/api/ai/titles", expect.anything());
  });

  it("calls /api/ai/rewrite for rewriteText", async () => {
    await aiTools.rewriteText("some text");
    expect(fetchSpy).toHaveBeenCalledWith("/api/ai/rewrite", expect.anything());
  });

  it("calls /api/ai/grammar for improveGrammar", async () => {
    await aiTools.improveGrammar("some text");
    expect(fetchSpy).toHaveBeenCalledWith("/api/ai/grammar", expect.anything());
  });

  it("calls /api/ai/continue for continueStory", async () => {
    await aiTools.continueStory("story passage");
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/ai/continue",
      expect.anything()
    );
  });

  it("calls /api/ai/summarize for summarizeArticle", async () => {
    await aiTools.summarizeArticle("long article text");
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/ai/summarize",
      expect.anything()
    );
  });

  it("calls /api/ai/feedback for provideFeedback", async () => {
    await aiTools.provideFeedback("draft text");
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/ai/feedback",
      expect.anything()
    );
  });

  // ── Payload formatting ─────────────────────────────────────────────────────

  it("sends correct payload for generateIdeas", async () => {
    await aiTools.generateIdeas("fantasy", "fiction", "teens");
    const [, options] = fetchSpy.mock.calls[0];
    const body = JSON.parse(options?.body as string);
    expect(body.topic).toBe("fantasy");
    expect(body.genre).toBe("fiction");
    expect(body.audience).toBe("teens");
  });

  it("sends correct payload for generateTitles with count", async () => {
    await aiTools.generateTitles("my draft text", 3);
    const [, options] = fetchSpy.mock.calls[0];
    const body = JSON.parse(options?.body as string);
    expect(body.draft_or_topic).toBe("my draft text");
    expect(body.count).toBe(3);
  });

  it("sends correct payload for rewriteText with tone", async () => {
    await aiTools.rewriteText("original text", "formal");
    const [, options] = fetchSpy.mock.calls[0];
    const body = JSON.parse(options?.body as string);
    expect(body.text).toBe("original text");
    expect(body.tone).toBe("formal");
  });

  // ── Error handling ─────────────────────────────────────────────────────────

  it("throws on non-ok response", async () => {
    fetchSpy.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 })
    );
    await expect(aiTools.generateIdeas("test")).rejects.toThrow("Unauthorized");
  });

  it("throws generic error when response has no error field", async () => {
    fetchSpy.mockResolvedValueOnce(
      new Response("{}", { status: 503 })
    );
    await expect(aiTools.generateIdeas("test")).rejects.toThrow(
      "AI service unavailable"
    );
  });

  it("handles network failure", async () => {
    fetchSpy.mockRejectedValueOnce(new Error("Network error"));
    await expect(aiTools.generateIdeas("test")).rejects.toThrow(
      "Network error"
    );
  });

  // ── Response parsing ───────────────────────────────────────────────────────

  it("returns parsed AIResponse object", async () => {
    const result = await aiTools.generateIdeas("test");
    expect(result).toHaveProperty("task");
    expect(result).toHaveProperty("results");
    expect(result).toHaveProperty("model");
    expect(Array.isArray(result.results)).toBe(true);
  });
});

// ─── Unauthenticated user ────────────────────────────────────────────────────

describe("AI Client - unauthenticated", () => {
  it("throws when user is not signed in", async () => {
    // Re-mock with no current user
    const { auth } = await import("@/lib/firebase/client");
    const original = auth.currentUser;
    Object.defineProperty(auth, "currentUser", { value: null, writable: true });

    await expect(aiTools.generateIdeas("test")).rejects.toThrow(
      "signed in"
    );

    // Restore
    Object.defineProperty(auth, "currentUser", {
      value: original,
      writable: true,
    });
  });
});

