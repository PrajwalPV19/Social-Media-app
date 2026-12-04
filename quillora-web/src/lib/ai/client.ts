/**
 * Client-side API helper for AI tools.
 * Calls Next.js route handlers which proxy to FastAPI.
 * Requires the user's Firebase auth token for authorization.
 */
import { AIToolType, AIResponse } from "@/types";
import { auth } from "@/lib/firebase/client";

async function getAuthToken(): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error("You must be signed in to use AI tools.");
  return user.getIdToken();
}

async function callAI(
  tool: AIToolType,
  payload: Record<string, unknown>
): Promise<AIResponse> {
  const token = await getAuthToken();
  const res = await fetch(`/api/ai/${tool}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "AI service unavailable");
  }
  return res.json();
}

export const aiTools = {
  generateIdeas: (topic: string, genre?: string, audience?: string) =>
    callAI("ideas", { topic, genre, audience }),

  generateTitles: (draftOrTopic: string, count = 5) =>
    callAI("titles", { draft_or_topic: draftOrTopic, count }),

  rewriteText: (text: string, tone?: string) =>
    callAI("rewrite", { text, tone }),

  improveGrammar: (text: string) => callAI("grammar", { text }),

  continueStory: (passage: string) => callAI("continue", { passage }),

  summarizeArticle: (articleText: string) =>
    callAI("summarize", { article_text: articleText }),

  provideFeedback: (draft: string) => callAI("feedback", { draft }),
};

