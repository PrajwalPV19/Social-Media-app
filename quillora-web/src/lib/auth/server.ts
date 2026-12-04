/**
 * Utility to verify Firebase ID tokens in route handlers.
 * Returns the authenticated user's UID or throws.
 */
import { adminAuth } from "@/lib/firebase/admin";
import { NextRequest } from "next/server";

export async function getAuthenticatedUser(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    throw new Error("Missing or invalid Authorization header");
  }
  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    throw new Error("Missing or invalid Authorization token");
  }
  try {
    return await adminAuth.verifyIdToken(token);
  } catch {
    throw new Error("Invalid Authorization token");
  }
}

export async function requireAdmin(request: NextRequest) {
  const user = await getAuthenticatedUser(request);
  // Check custom claims for admin role
  if (!user.admin) {
    throw new Error("Forbidden: admin access required");
  }
  return user;
}
