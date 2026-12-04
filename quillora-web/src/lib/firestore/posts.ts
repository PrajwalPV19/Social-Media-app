/**
 * Firestore service layer for posts (publications).
 * All DB operations go through here — resilient against missing composite indexes.
 */
import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  increment,
  writeBatch,
  QueryDocumentSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Post, PostCategory, PostStatus, PostType } from "@/types";
import { generateExcerpt } from "@/lib/utils";
import { estimateReadingTime } from "@/lib/utils";

const POSTS_COL = "posts";
const PAGE_SIZE = 12;

export interface CreatePostInput {
  title: string;
  subtitle?: string;
  content: string;
  type: PostType;
  category: PostCategory;
  tags: string[];
  coverImageUrl?: string;
  status: PostStatus;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorPhotoURL?: string | null;
}

function getMillis(dateObj: unknown): number {
  if (!dateObj || typeof dateObj !== "object") return 0;
  const d = dateObj as {
    _seconds?: number;
    seconds?: number;
    toMillis?: () => number;
  };
  if (typeof d.toMillis === "function") return d.toMillis();
  if (typeof d._seconds === "number") return d._seconds * 1000;
  if (typeof d.seconds === "number") return d.seconds * 1000;
  return 0;
}

function docToPost(d: QueryDocumentSnapshot): Post {
  const data = d.data();
  return {
    id: d.id,
    ...data,
    readingTimeMinutes: estimateReadingTime(data.content ?? ""),
  } as Post;
}

export async function createPost(input: CreatePostInput): Promise<string> {
  const excerpt = generateExcerpt(input.content);
  const ref = await addDoc(collection(db, POSTS_COL), {
    ...input,
    excerpt,
    likeCount: 0,
    commentCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    publishedAt: input.status === "published" ? serverTimestamp() : null,
  });
  return ref.id;
}

export async function getPost(postId: string): Promise<Post | null> {
  const snap = await getDoc(doc(db, POSTS_COL, postId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Post;
}

export async function getPublishedPosts(
  category?: PostCategory,
  cursor?: QueryDocumentSnapshot
) {
  try {
    let q = query(
      collection(db, POSTS_COL),
      where("status", "==", "published"),
      orderBy("publishedAt", "desc"),
      limit(PAGE_SIZE)
    );
    if (category) {
      q = query(
        collection(db, POSTS_COL),
        where("status", "==", "published"),
        where("category", "==", category),
        orderBy("publishedAt", "desc"),
        limit(PAGE_SIZE)
      );
    }
    if (cursor) {
      q = query(q, startAfter(cursor));
    }
    const snap = await getDocs(q);
    return {
      posts: snap.docs.map(docToPost),
      lastDoc: snap.docs[snap.docs.length - 1] ?? null,
      hasMore: snap.docs.length === PAGE_SIZE,
    };
  } catch (err: unknown) {
    const errorMsg = String(err);
    const isIndexError =
      (err as { code?: string })?.code === "failed-precondition" ||
      errorMsg.includes("index") ||
      errorMsg.includes("requires an index");

    if (isIndexError) {
      // Resilient fallback: Query using single-field filter without orderBy to bypass missing composite index
      const q = query(
        collection(db, POSTS_COL),
        where("status", "==", "published"),
        limit(100)
      );
      const snap = await getDocs(q);
      let posts = snap.docs.map(docToPost);
      if (category) {
        posts = posts.filter((p) => p.category === category);
      }
      posts.sort((a, b) => {
        const timeA = getMillis(a.publishedAt) || getMillis(a.createdAt);
        const timeB = getMillis(b.publishedAt) || getMillis(b.createdAt);
        return timeB - timeA;
      });
      return {
        posts: posts.slice(0, PAGE_SIZE),
        lastDoc: null,
        hasMore: false,
      };
    }
    throw err;
  }
}

export async function getTrendingPosts() {
  try {
    const q = query(
      collection(db, POSTS_COL),
      where("status", "==", "published"),
      orderBy("likeCount", "desc"),
      limit(PAGE_SIZE)
    );
    const snap = await getDocs(q);
    return snap.docs.map(docToPost);
  } catch (err: unknown) {
    const errorMsg = String(err);
    const isIndexError =
      (err as { code?: string })?.code === "failed-precondition" ||
      errorMsg.includes("index");

    if (isIndexError) {
      const q = query(
        collection(db, POSTS_COL),
        where("status", "==", "published"),
        limit(100)
      );
      const snap = await getDocs(q);
      const posts = snap.docs.map(docToPost);
      posts.sort((a, b) => (b.likeCount ?? 0) - (a.likeCount ?? 0));
      return posts.slice(0, PAGE_SIZE);
    }
    throw err;
  }
}

export async function getUserPosts(authorId: string, includesDrafts = false) {
  try {
    const statusFilter = includesDrafts
      ? ["published", "draft", "archived"]
      : ["published"];
    const q = query(
      collection(db, POSTS_COL),
      where("authorId", "==", authorId),
      where("status", "in", statusFilter)
    );
    const snap = await getDocs(q);
    const posts = snap.docs.map(docToPost);
    posts.sort((a, b) => {
      const timeA = getMillis(a.createdAt);
      const timeB = getMillis(b.createdAt);
      return timeB - timeA;
    });
    return posts;
  } catch (err) {
    console.error("getUserPosts error:", err);
    return [];
  }
}

export async function updatePost(
  postId: string,
  updates: Partial<Omit<Post, "id" | "authorId" | "createdAt">>
) {
  const ref = doc(db, POSTS_COL, postId);
  const updateData: Record<string, unknown> = {
    ...updates,
    updatedAt: serverTimestamp(),
  };
  if (updates.status === "published") {
    updateData.publishedAt = serverTimestamp();
  }
  if (updates.content) {
    updateData.excerpt = generateExcerpt(updates.content);
  }
  await updateDoc(ref, updateData);
}

export async function deletePost(postId: string) {
  await deleteDoc(doc(db, POSTS_COL, postId));
}

export async function toggleLike(postId: string, userId: string) {
  const likeRef = doc(db, POSTS_COL, postId, "likes", userId);
  const likeSnap = await getDoc(likeRef);
  const batch = writeBatch(db);

  if (likeSnap.exists()) {
    batch.delete(likeRef);
    batch.update(doc(db, POSTS_COL, postId), {
      likeCount: increment(-1),
    });
  } else {
    batch.set(likeRef, { userId, likedAt: serverTimestamp() });
    batch.update(doc(db, POSTS_COL, postId), {
      likeCount: increment(1),
    });
  }
  await batch.commit();
  return !likeSnap.exists();
}

export async function isPostLiked(
  postId: string,
  userId: string
): Promise<boolean> {
  const likeRef = doc(db, POSTS_COL, postId, "likes", userId);
  const snap = await getDoc(likeRef);
  return snap.exists();
}
