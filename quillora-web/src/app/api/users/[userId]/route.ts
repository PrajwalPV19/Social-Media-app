import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server";
import { adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";

type Params = { params: Promise<{ userId: string }> };
const UpdateProfileSchema = z.object({
  displayName: z.string().trim().min(1).max(60).optional(),
  username: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_]{3,20}$/)
    .transform((value) => value.toLowerCase())
    .optional(),
  bio: z.string().max(500).optional(),
  photoURL: z.string().url().nullable().optional(),
});

export async function GET(_request: NextRequest, { params }: Params) {
  const { userId } = await params;
  try {
    const snapshot = await adminDb.collection("users").doc(userId).get();
    if (!snapshot.exists) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const publicData = { ...snapshot.data() };
    delete publicData.email;
    return NextResponse.json({ uid: snapshot.id, ...publicData });
  } catch (error) {
    console.error("GET user profile error:", error);
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const { userId } = await params;
  try {
    const decoded = await getAuthenticatedUser(request);
    if (decoded.uid !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updates = UpdateProfileSchema.parse(await request.json());
    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "No profile changes provided" },
        { status: 400 }
      );
    }
    if (updates.username) {
      const usernameQuery = await adminDb
        .collection("users")
        .where("username", "==", updates.username)
        .limit(1)
        .get();
      if (!usernameQuery.empty && usernameQuery.docs[0].id !== userId) {
        return NextResponse.json(
          { error: "That username is already taken" },
          { status: 409 }
        );
      }
    }

    await adminDb.collection("users").doc(userId).update({
      ...updates,
      updatedAt: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    if (error instanceof Error && error.message.includes("Authorization")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("PATCH user profile error:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
