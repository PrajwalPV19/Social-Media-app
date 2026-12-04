/**
 * GET /api/posts/[postId]/comments — list comments
 * POST /api/posts/[postId]/comments — add a comment
 */
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server";
import { adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";

const AddCommentSchema = z.object({
  content: z.string().trim().min(1).max(2000),
});

type Params = { params: Promise<{ postId: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { postId } = await params;
    const post = await adminDb.collection("posts").doc(postId).get();
    if (!post.exists) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    if (post.data()?.status !== "published") {
      const decoded = await getAuthenticatedUser(_req).catch(() => null);
      if (
        !decoded ||
        (post.data()?.authorId !== decoded.uid && !decoded.admin)
      ) {
        return NextResponse.json({ error: "Post not found" }, { status: 404 });
      }
    }
    const snap = await adminDb
      .collection("posts")
      .doc(postId)
      .collection("comments")
      .orderBy("createdAt", "asc")
      .get();
    const comments = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return NextResponse.json({ comments });
  } catch (error) {
    console.error("GET post comments error:", error);
    return NextResponse.json({ error: "Failed to fetch comments" }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: Params) {
  const { postId } = await params;
  try {
    const decoded = await getAuthenticatedUser(request);
    const post = await adminDb.collection("posts").doc(postId).get();
    if (!post.exists) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    if (
      post.data()?.status !== "published" &&
      post.data()?.authorId !== decoded.uid &&
      !decoded.admin
    ) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    const body = await request.json();
    const validated = AddCommentSchema.parse(body);
    const actorSnapshot = await adminDb.collection("users").doc(decoded.uid).get();
    if (!actorSnapshot.exists) {
      return NextResponse.json({ error: "Complete your profile before commenting." }, { status: 400 });
    }
    const actorProfile = actorSnapshot.data()!;

    const ref = adminDb
      .collection("posts")
      .doc(postId)
      .collection("comments")
      .doc();
    const commentData = {
      ...validated,
      authorId: decoded.uid,
      authorName: actorProfile.displayName,
      authorUsername: actorProfile.username,
      authorPhotoURL: actorProfile.photoURL ?? null,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };
    const batch = adminDb.batch();
    batch.create(ref, commentData);
    batch.update(adminDb.collection("posts").doc(postId), {
      commentCount: FieldValue.increment(1),
    });
    await batch.commit();

    const authorId = post.data()?.authorId;
    if (authorId && authorId !== decoded.uid) {
      try {
        await adminDb.collection("notifications").add({
          recipientId: authorId,
          actorId: decoded.uid,
          actorName: actorProfile.displayName,
          actorUsername: actorProfile.username,
          actorPhotoURL: actorProfile.photoURL ?? null,
          type: "comment",
          postId,
          postTitle: post.data()?.title ?? "",
          read: false,
          createdAt: FieldValue.serverTimestamp(),
        });
      } catch (notificationError) {
        console.error("Failed to create comment notification:", notificationError);
      }
    }

    return NextResponse.json({ id: ref.id }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    if (error instanceof Error && error.message.includes("Authorization")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to add comment" }, { status: 500 });
  }
}
