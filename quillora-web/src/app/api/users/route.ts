import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";

export async function GET(request: NextRequest) {
  const username = request.nextUrl.searchParams.get("username")?.trim().toLowerCase();
  if (!username) {
    return NextResponse.json({ error: "Username is required" }, { status: 400 });
  }

  try {
    const userQuery = await adminDb
      .collection("users")
      .where("username", "==", username)
      .limit(1)
      .get();
    if (userQuery.empty) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userDoc = userQuery.docs[0];
    const user = userDoc.data();
    const [postCount, followerCount, followingCount] = await Promise.all([
      adminDb
        .collection("posts")
        .where("authorId", "==", userDoc.id)
        .where("status", "==", "published")
        .count()
        .get(),
      userDoc.ref.collection("followers").count().get(),
      userDoc.ref.collection("following").count().get(),
    ]);

    const publicProfile = { ...user };
    delete publicProfile.email;
    return NextResponse.json({
      profile: {
        uid: userDoc.id,
        ...publicProfile,
        publicationCount: postCount.data().count,
        followerCount: followerCount.data().count,
        followingCount: followingCount.data().count,
      },
    });
  } catch (error) {
    console.error("GET /api/users error:", error);
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 });
  }
}
