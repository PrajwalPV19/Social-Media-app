/**
 * Unit tests for the server-side auth utility.
 * Tests token extraction from headers and admin role check.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Mock Firebase Admin
vi.mock("@/lib/firebase/admin", () => ({
  adminAuth: {
    verifyIdToken: vi.fn(),
  },
  adminDb: {},
}));

import { getAuthenticatedUser, requireAdmin } from "@/lib/auth/server";
import { adminAuth } from "@/lib/firebase/admin";

function makeRequest(headers: Record<string, string> = {}): NextRequest {
  return new NextRequest("http://localhost:3000/api/test", { headers });
}

describe("getAuthenticatedUser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws when Authorization header is missing", async () => {
    const req = makeRequest();
    await expect(getAuthenticatedUser(req)).rejects.toThrow(
      "Missing or invalid Authorization header"
    );
  });

  it("throws when Authorization header has no Bearer prefix", async () => {
    const req = makeRequest({ Authorization: "Basic abc123" });
    await expect(getAuthenticatedUser(req)).rejects.toThrow(
      "Missing or invalid Authorization header"
    );
  });

  it("throws when Bearer token is empty", async () => {
    const req = makeRequest({ Authorization: "Bearer " });
    await expect(getAuthenticatedUser(req)).rejects.toThrow();
  });

  it("throws when token verification fails", async () => {
    vi.mocked(adminAuth.verifyIdToken).mockRejectedValueOnce(
      new Error("Token expired")
    );
    const req = makeRequest({ Authorization: "Bearer expired-token" });
    await expect(getAuthenticatedUser(req)).rejects.toThrow(
      "Invalid Authorization token"
    );
  });

  it("returns decoded token when valid", async () => {
    const mockDecoded = {
      uid: "user-123",
      email: "test@example.com",
      admin: false,
    };
    vi.mocked(adminAuth.verifyIdToken).mockResolvedValueOnce(
      mockDecoded as never
    );
    const req = makeRequest({ Authorization: "Bearer valid-token-abc" });
    const result = await getAuthenticatedUser(req);
    expect(result).toEqual(mockDecoded);
    expect(adminAuth.verifyIdToken).toHaveBeenCalledWith("valid-token-abc");
  });
});

describe("requireAdmin", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws when user is not admin", async () => {
    vi.mocked(adminAuth.verifyIdToken).mockResolvedValueOnce({
      uid: "user-123",
      admin: false,
    } as never);
    const req = makeRequest({ Authorization: "Bearer normal-user-token" });
    await expect(requireAdmin(req)).rejects.toThrow("admin access required");
  });

  it("returns decoded token when user is admin", async () => {
    const mockAdmin = { uid: "admin-123", admin: true };
    vi.mocked(adminAuth.verifyIdToken).mockResolvedValueOnce(
      mockAdmin as never
    );
    const req = makeRequest({ Authorization: "Bearer admin-token" });
    const result = await requireAdmin(req);
    expect(result.uid).toBe("admin-123");
    expect(result.admin).toBe(true);
  });

  it("throws when auth header is missing (inherits from getAuthenticatedUser)", async () => {
    const req = makeRequest();
    await expect(requireAdmin(req)).rejects.toThrow("Authorization");
  });
});

