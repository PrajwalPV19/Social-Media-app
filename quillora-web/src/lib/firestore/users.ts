/**
 * Firestore service layer for users.
 */
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  collection,
  query,
  where,
  getDocs,
  limit,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { UserProfile } from "@/types";

const USERS_COL = "users";

export async function createUserProfile(
  uid: string,
  data: Partial<UserProfile>
): Promise<void> {
  await setDoc(doc(db, USERS_COL, uid), {
    uid,
    username: data.username || "",
    displayName: data.displayName || "",
    email: data.email || "",
    bio: data.bio || "",
    photoURL: data.photoURL || null,
    interests: data.interests || [],
    role: "user",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, USERS_COL, uid));
  if (!snap.exists()) return null;
  return { uid: snap.id, ...snap.data() } as UserProfile;
}

export async function getUserByUsername(
  username: string
): Promise<UserProfile | null> {
  const q = query(
    collection(db, USERS_COL),
    where("username", "==", username),
    limit(1)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { uid: d.id, ...d.data() } as UserProfile;
}

export async function updateUserProfile(
  uid: string,
  updates: Partial<UserProfile>
): Promise<void> {
  await updateDoc(doc(db, USERS_COL, uid), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function checkUsernameAvailable(
  username: string
): Promise<boolean> {
  const q = query(
    collection(db, USERS_COL),
    where("username", "==", username),
    limit(1)
  );
  const snap = await getDocs(q);
  return snap.empty;
}

