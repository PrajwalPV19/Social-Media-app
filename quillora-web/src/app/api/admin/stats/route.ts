/**
 * GET /admin — Admin overview page
 * Protected by admin role check
 */
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/server";
import { adminDb } from "@/lib/firebase/admin";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);

    // Platform statistics
    const [postsSnap, usersSnap, reportsSnap] = await Promise.all([
      adminDb.collection("posts").where("status", "==", "published").count().get(),
      adminDb.collection("users").count().get(),
      adminDb.collection("reports").where("status", "==", "pending").count().get(),
    ]);

    return NextResponse.json({
      stats: {
        publishedPosts: postsSnap.data().count,
        totalUsers: usersSnap.data().count,
        pendingReports: reportsSnap.data().count,
      },
    });
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
}

