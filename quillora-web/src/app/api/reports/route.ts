/**
 * POST /api/reports — submit a content report
 */
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server";
import { adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";

const ReportSchema = z.object({
  targetType: z.enum(["post", "comment", "user"]),
  targetId: z.string().min(1),
  reason: z.enum(["spam", "harassment", "misinformation", "inappropriate", "other"]),
  details: z.string().max(500).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const decoded = await getAuthenticatedUser(request);
    const body = await request.json();
    const validated = ReportSchema.parse(body);

    await adminDb.collection("reports").add({
      ...validated,
      reporterId: decoded.uid,
      status: "pending",
      createdAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    if (error instanceof Error && error.message.includes("Authorization")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to submit report" }, { status: 500 });
  }
}
