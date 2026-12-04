import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server";
import { adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";

type Params = { params: Promise<{ userId: string }> };
const BookmarkSchema = z.object({
  postId: z.string().min(1),
  saved: z.boolean(),
});

export async function GET(request: NextRequest, { params }: Params) {
  const { userId } = await params;
  try {
    const decoded = await getAuthenticatedUser(request);
    if (decoded.uid !== userId && !decoded.admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const bookmarks = await adminDb
      .collection("users")
      .doc(userId)
      .collection("bookmarks")
      .orderBy("savedAt", "desc")
      .limit(100)
      .get();
    const posts = await Promise.all(
      bookmarks.docs.map(async (bookmark) => {
        const postId = bookmark.id;
        const post = await adminDb.collection("posts").doc(postId).get();
        if (!post.exists || post.data()?.status !== "published") return null;
        return { id: post.id, ...post.data() };
      })
    );
    return NextResponse.json({
      posts: posts.filter((post) => post !== null),
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Authorization")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("GET bookmarks error:", error);
    return NextResponse.json({ error: "Failed to fetch bookmarks" }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: Params) {
  const { userId } = await params;
  try {
    const decoded = await getAuthenticatedUser(request);
    if (decoded.uid !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const body = BookmarkSchema.parse(await request.json());
    const post = await adminDb.collection("posts").doc(body.postId).get();
    if (!post.exists || post.data()?.status !== "published") {
      return NextResponse.json({ error: "Publication not found" }, { status: 404 });
    }

    const ref = adminDb
      .collection("users")
      .doc(userId)
      .collection("bookmarks")
      .doc(body.postId);
    if (body.saved) {
      await ref.set({ postId: body.postId, savedAt: FieldValue.serverTimestamp() });
    } else {
      await ref.delete();
    }
    return NextResponse.json({ saved: body.saved });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    if (error instanceof Error && error.message.includes("Authorization")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("POST bookmark error:", error);
    return NextResponse.json({ error: "Failed to update bookmark" }, { status: 500 });
  }
}
