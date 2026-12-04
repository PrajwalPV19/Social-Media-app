/**
 * GET /api/posts — list published posts with optional category filter and pagination
 * POST /api/posts — create a new post (authenticated)
 */
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server";
import { adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";
import { generateExcerpt, POST_CATEGORIES } from "@/lib/utils";
import { PostCategory } from "@/types";
import { z } from "zod";

const CreatePostSchema = z.object({
  title: z.string().min(1, "Title is required").max(300),
  subtitle: z.string().max(500).optional(),
  content: z.string().min(1, "Content is required").max(100000),
  type: z.enum(["article", "story", "poem", "review"]).default("article"),
  category: z.enum(POST_CATEGORIES).default("Fiction"),
  tags: z.array(z.string().max(50)).max(10).default([]),
  coverImageUrl: z
    .string()
    .optional()
    .nullable()
    .transform((val) => {
      if (!val || typeof val !== "string") return null;
      const trimmed = val.trim();
      return trimmed.startsWith("http://") || trimmed.startsWith("https://")
        ? trimmed
        : null;
    }),
  status: z.enum(["draft", "published"]).default("published"),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") as PostCategory | null;
    const pageSize = Math.min(parseInt(searchParams.get("limit") || "12"), 24);

    try {
      let queryRef = adminDb
        .collection("posts")
        .where("status", "==", "published")
        .orderBy("publishedAt", "desc")
        .limit(pageSize);

      if (category) {
        queryRef = adminDb
          .collection("posts")
          .where("status", "==", "published")
          .where("category", "==", category)
          .orderBy("publishedAt", "desc")
          .limit(pageSize);
      }

      const snap = await queryRef.get();
      const posts = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return NextResponse.json({ posts, count: posts.length });
    } catch (queryError) {
      console.warn("Falling back to in-memory filter for GET /api/posts:", queryError);
      const snap = await adminDb
        .collection("posts")
        .where("status", "==", "published")
        .limit(100)
        .get();

      let posts = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (category) {
        posts = posts.filter((p: any) => p.category === category);
      }
      posts.sort((a: any, b: any) => {
        const timeA = a.publishedAt?._seconds ?? a.createdAt?._seconds ?? 0;
        const timeB = b.publishedAt?._seconds ?? b.createdAt?._seconds ?? 0;
        return timeB - timeA;
      });

      const sliced = posts.slice(0, pageSize);
      return NextResponse.json({ posts: sliced, count: sliced.length });
    }
  } catch (error) {
    console.error("GET /api/posts error:", error);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const decoded = await getAuthenticatedUser(request);
    const body = await request.json();
    const validated = CreatePostSchema.parse(body);

    let authorSnapshot = await adminDb.collection("users").doc(decoded.uid).get();
    
    // Auto-create user profile if missing so publishing is never blocked
    if (!authorSnapshot.exists) {
      const email = decoded.email || "";
      const baseName = (decoded.name || email.split("@")[0] || "writer")
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, "_")
        .slice(0, 15);
      const username = `${baseName}_${decoded.uid.slice(0, 5)}`;
      const newAuthor = {
        uid: decoded.uid,
        username,
        displayName: decoded.name || body.authorName || "QUILLORA Writer",
        email,
        photoURL: decoded.picture || body.authorPhotoURL || null,
        bio: "",
        interests: [],
        role: "user",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      };
      await adminDb.collection("users").doc(decoded.uid).set(newAuthor, { merge: true });
      authorSnapshot = await adminDb.collection("users").doc(decoded.uid).get();
    }

    const author = authorSnapshot.data() || {};
    const excerpt = generateExcerpt(validated.content);

    const postData = {
      ...validated,
      authorId: decoded.uid,
      authorName: author.displayName || body.authorName || "QUILLORA Writer",
      authorUsername: author.username || body.authorUsername || `writer_${decoded.uid.slice(0, 5)}`,
      authorPhotoURL: author.photoURL ?? body.authorPhotoURL ?? null,
      excerpt,
      likeCount: 0,
      commentCount: 0,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      publishedAt:
        validated.status === "published"
          ? FieldValue.serverTimestamp()
          : null,
    };

    const ref = await adminDb.collection("posts").add(postData);
    return NextResponse.json({ id: ref.id, success: true }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error("POST /api/posts Zod validation error:", error.issues);
      const firstIssue = error.issues[0]?.message || "Invalid input data";
      return NextResponse.json({ error: firstIssue, details: error.issues }, { status: 400 });
    }
    if (error instanceof Error && error.message.includes("Authorization")) {
      return NextResponse.json({ error: "Unauthorized — please sign in again." }, { status: 401 });
    }
    console.error("POST /api/posts error:", error);
    return NextResponse.json({ error: "Failed to create post. Please try again." }, { status: 500 });
  }
}
