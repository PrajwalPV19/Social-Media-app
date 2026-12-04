/**
 * Admin reports API
 * GET /api/admin/reports — list pending reports
 * PATCH /api/admin/reports/[reportId] — update report status
 */
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/server";
import { adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";

const UpdateReportSchema = z.object({
  status: z.enum(["reviewed", "resolved"]),
  action: z.enum(["hide_content", "restore_content", "disable_user", "no_action"]).optional(),
  targetId: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const snap = await adminDb
      .collection("reports")
      .orderBy("createdAt", "desc")
      .limit(50)
      .get();
    const reports = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return NextResponse.json({ reports });
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin(request);
    const { searchParams } = new URL(request.url);
    const reportId = searchParams.get("reportId");
    if (!reportId) {
      return NextResponse.json({ error: "Missing reportId" }, { status: 400 });
    }

    const body = await request.json();
    const { status, action, targetId } = UpdateReportSchema.parse(body);

    await adminDb.collection("reports").doc(reportId).update({
      status,
      resolvedAt: FieldValue.serverTimestamp(),
    });

    // Take action if specified
    if (action === "hide_content" && targetId) {
      await adminDb.collection("posts").doc(targetId).update({ status: "hidden" });
    } else if (action === "restore_content" && targetId) {
      await adminDb.collection("posts").doc(targetId).update({ status: "published" });
    } else if (action === "disable_user" && targetId) {
      await adminDb.collection("users").doc(targetId).update({ disabled: true });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to update report" }, { status: 500 });
  }
}
