/**
 * Auth context — provides current Firebase user and profile to the app.
 */
"use client";
import {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useState,
  ReactNode,
} from "react";
import { User, onAuthStateChanged } from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase/client";
import { getUserProfile, createUserProfile } from "@/lib/firestore/users";
import { UserProfile } from "@/types";

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  profile: null,
  loading: true,
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  const refreshProfile = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      setProfile(null);
      return;
    }
    let nextProfile = await getUserProfile(currentUser.uid);
    if (!nextProfile) {
      const baseName = (currentUser.displayName || currentUser.email?.split("@")[0] || "writer")
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, "_")
        .slice(0, 15);
      const username = `${baseName || "writer"}_${currentUser.uid.slice(0, 5)}`;
      await createUserProfile(currentUser.uid, {
        displayName: currentUser.displayName || "QUILLORA Writer",
        username,
        email: currentUser.email || "",
        photoURL: currentUser.photoURL || null,
      });
      nextProfile = await getUserProfile(currentUser.uid);
    }
    setProfile(nextProfile);
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!active) return;
      setUser(firebaseUser);
      try {
        let nextProfile = firebaseUser
          ? await getUserProfile(firebaseUser.uid)
          : null;
        if (firebaseUser && !nextProfile) {
          const baseName = (firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "writer")
            .toLowerCase()
            .replace(/[^a-z0-9_]/g, "_")
            .slice(0, 15);
          const username = `${baseName || "writer"}_${firebaseUser.uid.slice(0, 5)}`;
          await createUserProfile(firebaseUser.uid, {
            displayName: firebaseUser.displayName || "QUILLORA Writer",
            username,
            email: firebaseUser.email || "",
            photoURL: firebaseUser.photoURL || null,
          });
          nextProfile = await getUserProfile(firebaseUser.uid);
        }
        if (active) setProfile(nextProfile);
      } catch (error) {
        console.error("Failed to load the signed-in user profile:", error);
        if (active) setProfile(null);
      } finally {
        if (active) setLoading(false);
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
