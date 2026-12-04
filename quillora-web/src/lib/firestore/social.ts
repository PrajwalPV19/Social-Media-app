/**
 * Firestore service layer for comments, bookmarks, follow, and notifications.
 */
import {
  collection,
  doc,
  addDoc,
  getDocs,
  setDoc,
  deleteDoc,
  getDoc,
  query,
  orderBy,
  serverTimestamp,
  where,
  onSnapshot,
  updateDoc,
  limit,
  Unsubscribe,
  increment,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Comment, AppNotification } from "@/types";

// ─── Comments ─────────────────────────────────────────────────────────────────

export async function addComment(
  postId: string,
  authorId: string,
  authorName: string,
  authorUsername: string,
  authorPhotoURL: string | null,
  content: string
): Promise<string> {
  const ref = await addDoc(
    collection(db, "posts", postId, "comments"),
    {
      authorId,
      authorName,
      authorUsername,
      authorPhotoURL,
      content,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }
  );
  // Increment post commentCount
  await updateDoc(doc(db, "posts", postId), {
    commentCount: increment(1),
  });
  return ref.id;
}

export function subscribeToComments(
  postId: string,
  callback: (comments: Comment[]) => void
): Unsubscribe {
  const q = query(
    collection(db, "posts", postId, "comments"),
    orderBy("createdAt", "asc")
  );
  return onSnapshot(q, (snap) => {
    const comments = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as Comment[];
    callback(comments);
  });
}

// ─── Bookmarks ────────────────────────────────────────────────────────────────

export async function toggleBookmark(
  userId: string,
  postId: string
): Promise<boolean> {
  const ref = doc(db, "users", userId, "bookmarks", postId);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    await deleteDoc(ref);
    return false;
  } else {
    await setDoc(ref, { postId, savedAt: serverTimestamp() });
    return true;
  }
}

export async function isBookmarked(
  userId: string,
  postId: string
): Promise<boolean> {
  const ref = doc(db, "users", userId, "bookmarks", postId);
  const snap = await getDoc(ref);
  return snap.exists();
}

export async function getUserBookmarks(userId: string) {
  const q = query(
    collection(db, "users", userId, "bookmarks"),
    orderBy("savedAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// ─── Follow ───────────────────────────────────────────────────────────────────

export async function toggleFollow(
  followerId: string,
  targetId: string
): Promise<boolean> {
  const followingRef = doc(db, "users", followerId, "following", targetId);
  const followerRef = doc(db, "users", targetId, "followers", followerId);
  const snap = await getDoc(followingRef);
  const batch = writeBatch(db);
  if (snap.exists()) {
    batch.delete(followingRef);
    batch.delete(followerRef);
    await batch.commit();
    return false;
  } else {
    batch.set(followingRef, { targetId, since: serverTimestamp() });
    batch.set(followerRef, { followerId, since: serverTimestamp() });
    await batch.commit();
    return true;
  }
}

export async function isFollowing(
  followerId: string,
  targetId: string
): Promise<boolean> {
  const ref = doc(db, "users", followerId, "following", targetId);
  const snap = await getDoc(ref);
  return snap.exists();
}

export async function getFollowingIds(userId: string): Promise<string[]> {
  const q = query(collection(db, "users", userId, "following"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.id);
}

// ─── Notifications ────────────────────────────────────────────────────────────

export async function createNotification(
  recipientId: string,
  data: Omit<AppNotification, "id" | "createdAt" | "read">
): Promise<void> {
  if (recipientId === data.actorId) return; // Don't notify yourself
  await addDoc(collection(db, "notifications"), {
    ...data,
    recipientId,
    read: false,
    createdAt: serverTimestamp(),
  });
}

export function subscribeToNotifications(
  userId: string,
  callback: (notifications: AppNotification[]) => void
): Unsubscribe {
  const q = query(
    collection(db, "notifications"),
    where("recipientId", "==", userId),
    orderBy("createdAt", "desc"),
    limit(50)
  );
  return onSnapshot(q, (snap) => {
    const notifications = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as AppNotification[];
    callback(notifications);
  });
}

export async function markNotificationRead(notificationId: string) {
  await updateDoc(doc(db, "notifications", notificationId), { read: true });
}

export async function markAllNotificationsRead(userId: string) {
  const q = query(
    collection(db, "notifications"),
    where("recipientId", "==", userId),
    where("read", "==", false)
  );
  const snap = await getDocs(q);
  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.update(d.ref, { read: true }));
  await batch.commit();
}

