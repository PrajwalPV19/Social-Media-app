import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/server";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { z } from "zod";

const UpdateUserSchema = z.object({
  uid: z.string().min(1),
  disabled: z.boolean(),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const snapshot = await adminDb
      .collection("users")
      .orderBy("createdAt", "desc")
      .limit(100)
      .get();
    return NextResponse.json({
      users: snapshot.docs.map((userDoc) => ({
        uid: userDoc.id,
        ...userDoc.data(),
      })),
    });
  } catch (error) {
    console.error("GET admin users error:", error);
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin(request);
    const { uid, disabled } = UpdateUserSchema.parse(await request.json());
    await adminAuth.updateUser(uid, { disabled });
    await adminDb.collection("users").doc(uid).update({ disabled });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    console.error("PATCH admin user error:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}
