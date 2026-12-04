/**
 * GET /api/posts/[postId] — get post details
 * PATCH /api/posts/[postId] — update an owned post
 * DELETE /api/posts/[postId] — delete an owned post
 */
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server";
import { adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";
import { generateExcerpt } from "@/lib/utils";
import { z } from "zod";

const UpdatePostSchema = z.object({
  title: z.string().min(1).max(300).optional(),
  subtitle: z.string().max(500).optional(),
  content: z.string().min(1).max(100000).optional(),
  type: z.enum(["article", "story", "poem", "review"]).optional(),
  category: z.string().optional(),
  tags: z.array(z.string().max(50)).max(10).optional(),
  coverImageUrl: z.string().url().optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).optional(),
});

type Params = { params: Promise<{ postId: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { postId } = await params;
  try {
    const snap = await adminDb.collection("posts").doc(postId).get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    const post = snap.data();
    if (post?.status !== "published") {
      try {
        const decoded = await getAuthenticatedUser(_req);
        if (post?.authorId !== decoded.uid && !decoded.admin) {
          return NextResponse.json({ error: "Post not found" }, { status: 404 });
        }
      } catch {
        return NextResponse.json({ error: "Post not found" }, { status: 404 });
      }
    }
    return NextResponse.json({ id: snap.id, ...post });
  } catch (error) {
    console.error("GET /api/posts/[postId] error:", error);
    return NextResponse.json({ error: "Failed to fetch post" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const { postId } = await params;
  try {
    const decoded = await getAuthenticatedUser(request);
    const snap = await adminDb.collection("posts").doc(postId).get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    const post = snap.data()!;
    if (post.authorId !== decoded.uid) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const validated = UpdatePostSchema.parse(body);

    const updateData: Record<string, unknown> = {
      ...validated,
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (validated.content) {
      updateData.excerpt = generateExcerpt(validated.content);
    }
    if (validated.status === "published" && post.status !== "published") {
      updateData.publishedAt = FieldValue.serverTimestamp();
    }

    await adminDb.collection("posts").doc(postId).update(updateData);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    if (error instanceof Error && error.message.includes("Authorization")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update post" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const { postId } = await params;
  try {
    const decoded = await getAuthenticatedUser(request);
    const snap = await adminDb.collection("posts").doc(postId).get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    if (snap.data()!.authorId !== decoded.uid && !decoded.admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    await adminDb.collection("posts").doc(postId).delete();
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Authorization")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to delete post" }, { status: 500 });
  }
}
