/**
 * POST /api/posts/[postId]/like — toggle like on a post
 */
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server";
import { adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";

type Params = { params: Promise<{ postId: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  const { postId } = await params;
  try {
    const decoded = await getAuthenticatedUser(request);
    const post = await adminDb.collection("posts").doc(postId).get();
    if (
      !post.exists ||
      (post.data()?.status !== "published" &&
        post.data()?.authorId !== decoded.uid &&
        !decoded.admin)
    ) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    const like = await adminDb
      .collection("posts")
      .doc(postId)
      .collection("likes")
      .doc(decoded.uid)
      .get();
    return NextResponse.json({ liked: like.exists });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: NextRequest, { params }: Params) {
  const { postId } = await params;
  try {
    const decoded = await getAuthenticatedUser(request);
    const postRef = adminDb.collection("posts").doc(postId);
    const likeRef = postRef.collection("likes").doc(decoded.uid);
    let liked = false;
    let authorId = "";
    let title = "";
    await adminDb.runTransaction(async (transaction) => {
      const [postSnap, likeSnap] = await Promise.all([
        transaction.get(postRef),
        transaction.get(likeRef),
      ]);
      if (!postSnap.exists) throw new Error("Post not found");
      const post = postSnap.data()!;
      authorId = post.authorId;
      title = post.title;
      if (
        post.status !== "published" &&
        post.authorId !== decoded.uid &&
        !decoded.admin
      ) {
        throw new Error("Post not found");
      }
      if (likeSnap.exists) {
        transaction.delete(likeRef);
        transaction.update(postRef, { likeCount: FieldValue.increment(-1) });
      } else {
        transaction.set(likeRef, {
          userId: decoded.uid,
          likedAt: FieldValue.serverTimestamp(),
        });
        transaction.update(postRef, { likeCount: FieldValue.increment(1) });
        liked = true;
      }
    });

    if (liked && authorId !== decoded.uid) {
      try {
        const actor = await adminDb.collection("users").doc(decoded.uid).get();
        await adminDb.collection("notifications").add({
          recipientId: authorId,
          actorId: decoded.uid,
          actorName: actor.data()?.displayName ?? "A reader",
          actorUsername: actor.data()?.username ?? decoded.uid,
          actorPhotoURL: actor.data()?.photoURL ?? null,
          type: "like",
          postId,
          postTitle: title,
          read: false,
          createdAt: FieldValue.serverTimestamp(),
        });
      } catch (notificationError) {
        console.error("Failed to create like notification:", notificationError);
      }
    }
    return NextResponse.json({ liked });
  } catch (error) {
    if (error instanceof Error && error.message === "Post not found") {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    if (error instanceof Error && error.message.includes("Authorization")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("POST post like error:", error);
    return NextResponse.json({ error: "Failed to toggle like" }, { status: 500 });
  }
}
