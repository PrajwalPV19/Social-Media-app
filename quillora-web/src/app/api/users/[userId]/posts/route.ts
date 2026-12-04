import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server";
import { adminDb } from "@/lib/firebase/admin";
import type { Post } from "@/types";

type Params = { params: Promise<{ userId: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  const { userId } = await params;
  const includeDrafts = request.nextUrl.searchParams.get("includeDrafts") === "1";

  try {
    if (includeDrafts) {
      const decoded = await getAuthenticatedUser(request);
      if (decoded.uid !== userId && !decoded.admin) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    // Query by authorId directly to avoid requiring composite indexes in Firestore
    const snapshot = await adminDb
      .collection("posts")
      .where("authorId", "==", userId)
      .limit(100)
      .get();

    let posts = snapshot.docs.map((postDoc) => ({
      id: postDoc.id,
      ...postDoc.data(),
    })) as Post[];

    if (!includeDrafts) {
      posts = posts.filter((p) => p.status === "published");
    }

    // Sort descending by date in memory
    posts.sort((a, b) => {
      const getMillis = (dateObj: unknown): number => {
        if (!dateObj || typeof dateObj !== "object") return 0;
        const d = dateObj as { _seconds?: number; seconds?: number; toMillis?: () => number };
        if (typeof d.toMillis === "function") return d.toMillis();
        if (typeof d._seconds === "number") return d._seconds * 1000;
        if (typeof d.seconds === "number") return d.seconds * 1000;
        return 0;
      };
      const timeA = getMillis(a.publishedAt) || getMillis(a.createdAt);
      const timeB = getMillis(b.publishedAt) || getMillis(b.createdAt);
      return timeB - timeA;
    });

    return NextResponse.json({ posts });
  } catch (error) {
    if (includeDrafts && error instanceof Error && error.message.includes("Authorization")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("GET user posts error:", error);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}
