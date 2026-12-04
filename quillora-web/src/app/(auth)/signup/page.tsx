"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  updateProfile,
  type AuthError,
} from "firebase/auth";

function getAuthErrorMessage(code: string): string {
  switch (code) {
    case "auth/operation-not-allowed":
      return "Email/Password sign-in is not enabled in Firebase Console. Please go to Authentication → Sign-in method and enable 'Email/Password'.";
    case "auth/email-already-in-use":
      return "An account with this email address already exists. Try signing in instead.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "Password is too weak. Please use at least 6 characters.";
    case "auth/configuration-not-found":
      return "Firebase Authentication is not configured for this project. Open Firebase Console → Authentication to initialize it.";
    default:
      return "We couldn't create your account. Please try again.";
  }
}
import { Feather, Loader2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { auth } from "@/lib/firebase/client";
import { isFirebaseConfigured } from "@/lib/firebase/client";
import { checkUsernameAvailable, createUserProfile } from "@/lib/firestore/users";
import { useAuth } from "@/contexts/AuthContext";

export default function SignupPage() {
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const normalizedUsername = username.trim().toLowerCase();

    try {
      if (!isFirebaseConfigured) {
        throw new Error("Account creation is not configured. Add Firebase settings to quillora-web/.env.local.");
      }
      if (!/^[a-z0-9_]{3,20}$/.test(normalizedUsername)) {
        throw new Error("Usernames must be 3–20 characters using letters, numbers, or underscores.");
      }
      if (!(await checkUsernameAvailable(normalizedUsername))) {
        throw new Error("That username is already taken. Please choose another.");
      }

      const credential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      await updateProfile(credential.user, { displayName: displayName.trim() });
      await createUserProfile(credential.user.uid, {
        displayName: displayName.trim(),
        username: normalizedUsername,
        email: credential.user.email ?? email.trim(),
      });
      await refreshProfile();
      router.replace("/home");
    } catch (reason) {
      const authErr = reason as AuthError;
      if (authErr?.code) {
        setError(getAuthErrorMessage(authErr.code));
      } else {
        setError(
          reason instanceof Error
            ? reason.message
            : "We couldn’t create your account. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FAFAF8] px-4 py-16">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="mb-6 inline-flex items-center gap-2">
            <Feather className="h-6 w-6 text-violet-600" />
            <span className="text-2xl font-bold text-[#1a1a2e]">
              QUILLO<span className="text-violet-600">RA</span>
            </span>
          </Link>
          <h1 className="text-3xl font-bold text-[#1a1a2e]">Join the reading room</h1>
          <p className="mt-2 text-sm text-gray-500">
            Make a little space for what you want to say.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-gray-100 bg-white p-8 shadow-sm"
        >
          {error && (
            <p role="alert" className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}
          <Input
            label="Display name"
            autoComplete="name"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            required
            maxLength={60}
          />
          <Input
            label="Username"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
            minLength={3}
            maxLength={20}
            pattern="[A-Za-z0-9_]{3,20}"
          />
          <p className="-mt-3 text-xs text-gray-500">
            Usernames use 3–20 letters, numbers, or underscores.
          </p>
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            required
          />
          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Creating account…
              </span>
            ) : (
              "Create account"
            )}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-violet-700 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
