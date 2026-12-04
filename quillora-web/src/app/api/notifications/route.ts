/**
 * GET /api/notifications — list current user's notifications
 */
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server";
import { adminDb } from "@/lib/firebase/admin";

export async function GET(request: NextRequest) {
  try {
    const decoded = await getAuthenticatedUser(request);
    const snap = await adminDb
      .collection("notifications")
      .where("recipientId", "==", decoded.uid)
      .orderBy("createdAt", "desc")
      .limit(50)
      .get();

    const notifications = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return NextResponse.json({ notifications });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const decoded = await getAuthenticatedUser(request);
    const { notificationId, markAll } = await request.json();

    if (markAll) {
      const snap = await adminDb
        .collection("notifications")
        .where("recipientId", "==", decoded.uid)
        .where("read", "==", false)
        .get();
      const batch = adminDb.batch();
      snap.docs.forEach((d) => batch.update(d.ref, { read: true }));
      await batch.commit();
    } else if (notificationId) {
      const ref = adminDb.collection("notifications").doc(notificationId);
      const doc = await ref.get();
      if (doc.data()?.recipientId !== decoded.uid) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      await ref.update({ read: true });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to update notification" }, { status: 500 });
  }
}

