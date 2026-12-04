/**
 * POST /api/users/[userId]/follow — follow or unfollow a user
 */
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server";
import { adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";

type Params = { params: Promise<{ userId: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  const { userId } = await params;
  try {
    const decoded = await getAuthenticatedUser(request);
    const following = await adminDb
      .collection("users")
      .doc(decoded.uid)
      .collection("following")
      .doc(userId)
      .get();
    return NextResponse.json({ following: following.exists });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: NextRequest, { params }: Params) {
  const { userId } = await params;
  try {
    const decoded = await getAuthenticatedUser(request);
    if (decoded.uid === userId) {
      return NextResponse.json({ error: "Cannot follow yourself" }, { status: 400 });
    }
    const target = await adminDb.collection("users").doc(userId).get();
    if (!target.exists) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const followingRef = adminDb
      .collection("users")
      .doc(decoded.uid)
      .collection("following")
      .doc(userId);
    const followerRef = adminDb
      .collection("users")
      .doc(userId)
      .collection("followers")
      .doc(decoded.uid);

    const snap = await followingRef.get();
    if (snap.exists) {
      await followingRef.delete();
      await followerRef.delete();
      return NextResponse.json({ following: false });
    } else {
      await followingRef.set({ targetId: userId, since: FieldValue.serverTimestamp() });
      await followerRef.set({ followerId: decoded.uid, since: FieldValue.serverTimestamp() });
      try {
        const actor = await adminDb.collection("users").doc(decoded.uid).get();
        await adminDb.collection("notifications").add({
          recipientId: userId,
          actorId: decoded.uid,
          actorName: actor.data()?.displayName ?? "A reader",
          actorUsername: actor.data()?.username ?? decoded.uid,
          actorPhotoURL: actor.data()?.photoURL ?? null,
          type: "follow",
          read: false,
          createdAt: FieldValue.serverTimestamp(),
        });
      } catch (notificationError) {
        console.error("Failed to create follow notification:", notificationError);
      }
      return NextResponse.json({ following: true });
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes("Authorization")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("POST follow error:", error);
    return NextResponse.json({ error: "Failed to toggle follow" }, { status: 500 });
  }
}
