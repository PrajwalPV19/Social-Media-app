/**
 * AI proxy routes — Next.js route handlers proxy to FastAPI AI service.
 * The browser never talks directly to FastAPI or knows the service URL.
 */
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server";

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";
const AI_SERVICE_SECRET = process.env.AI_SERVICE_SECRET || "";

const MAX_TEXT_LENGTH = 10000;

async function proxyToAI(
  toolPath: string,
  body: Record<string, unknown>,
  request: NextRequest
): Promise<NextResponse> {
  try {
    // Require authentication
    await getAuthenticatedUser(request);

    // Basic size guard
    const bodyStr = JSON.stringify(body);
    if (bodyStr.length > MAX_TEXT_LENGTH * 2) {
      return NextResponse.json({ error: "Request too large" }, { status: 413 });
    }

    const res = await fetch(`${AI_SERVICE_URL}/ai/${toolPath}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Service-Secret": AI_SERVICE_SECRET,
      },
      body: bodyStr,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return NextResponse.json(
        { error: err.detail || "AI service error" },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      error.message.includes("Authorization")
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error(`AI proxy error (${toolPath}):`, error);
    return NextResponse.json(
      { error: "AI service temporarily unavailable" },
      { status: 503 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ tool: string }> }
) {
  const { tool } = await params;
  const allowedTools = [
    "ideas",
    "titles",
    "rewrite",
    "grammar",
    "continue",
    "summarize",
    "feedback",
  ];
  if (!allowedTools.includes(tool)) {
    return NextResponse.json({ error: "Unknown AI tool" }, { status: 404 });
  }

  const body = await request.json();
  return proxyToAI(tool, body, request);
}

