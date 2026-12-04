/**
 * Login page — email/password + Google sign-in.
 */
"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  AuthError,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase/client";
import { getUserProfile, createUserProfile } from "@/lib/firestore/users";
import { Feather, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useAuth } from "@/contexts/AuthContext";

function getAuthErrorMessage(code: string): string {
  switch (code) {
    case "auth/user-not-found":
      return "No account found with this email address.";
    case "auth/wrong-password":
      return "Incorrect password. Please try again.";
    case "auth/invalid-credential":
      return "Invalid email or password. Please try again.";
    case "auth/too-many-requests":
      return "Too many failed attempts. Please try again later or reset your password.";
    case "auth/user-disabled":
      return "This account has been disabled. Please contact support.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/configuration-not-found":
      return "Firebase Authentication isn’t configured for this project. In Firebase Console, open Authentication and click Get started, then enable Email/Password and Google under Sign-in method.";
    case "auth/operation-not-allowed":
      return "This sign-in method is disabled. In Firebase Console, open Authentication → Sign-in method and enable it.";
    case "auth/unauthorized-domain":
      return "This website domain isn’t authorized for sign-in. In Firebase Console, open Authentication → Settings → Authorized domains and add localhost.";
    case "auth/popup-closed-by-user":
      return "Sign-in popup was closed. Please try again.";
    case "auth/cancelled-popup-request":
      return "";
    default:
      return "An unexpected error occurred. Please try again.";
  }
}

export default function LoginPage() {
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (!isFirebaseConfigured) {
        throw new Error("Sign-in is not configured. Add Firebase settings to quillora-web/.env.local.");
      }
      await signInWithEmailAndPassword(auth, email.trim(), password);
      await refreshProfile();
      router.push("/home");
    } catch (err) {
      const authError = err as AuthError;
      setError(
        authError.code
          ? getAuthErrorMessage(authError.code)
          : err instanceof Error
            ? err.message
            : "An unexpected error occurred. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setError("");
    setGoogleLoading(true);
    try {
      if (!isFirebaseConfigured) {
        throw new Error("Sign-in is not configured. Add Firebase settings to quillora-web/.env.local.");
      }
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(auth, provider);
      const { user } = result;

      // Create profile if first-time Google sign-in
      const existing = await getUserProfile(user.uid);
      if (!existing) {
        const baseUsername = (user.displayName ?? user.email ?? "reader")
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, "_")
          .slice(0, 13);
        const username = `${baseUsername || "reader"}_${user.uid.slice(0, 6)}`;
        await createUserProfile(user.uid, {
          displayName: user.displayName ?? "QUILLORA User",
          username,
          email: user.email ?? "",
          photoURL: user.photoURL ?? null,
        });
        await refreshProfile();
        router.push(`/profile/${username}`);
      } else {
        await refreshProfile();
        router.push("/home");
      }
    } catch (err) {
      const authError = err as AuthError;
      const msg = getAuthErrorMessage(authError.code);
      if (msg) setError(msg);
      else if (err instanceof Error) setError(err.message);
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        {/* ── Brand ── */}
        <div className="text-center mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 justify-center mb-6"
          >
            <Feather className="h-6 w-6 text-violet-600" />
            <span
              className="text-2xl font-bold text-[#1a1a2e]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              QUILLO<span className="text-violet-600">RA</span>
            </span>
          </Link>
          <h1
            className="text-3xl font-bold text-[#1a1a2e] leading-tight"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Continue your literary journey
          </p>
        </div>

        {/* ── Card ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
          {/* Google Sign-In */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading || loading}
            className={cn(
              "w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl",
              "border border-gray-200 text-sm font-medium text-gray-700",
              "hover:bg-gray-50 transition-colors duration-150",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {googleLoading ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-gray-700" />
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
            )}
            {googleLoading ? "Signing in…" : "Continue with Google"}
          </button>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-gray-400">
                or sign in with email
              </span>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-5 rounded-lg bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[#1a1a2e]">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className={cn(
                    "w-full rounded-lg border border-gray-200 hover:border-gray-300 bg-white",
                    "px-3.5 py-2.5 pr-10 text-sm text-[#1a1a2e] placeholder:text-gray-400",
                    "outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-colors"
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Forgot password */}
            <div className="flex justify-end -mt-2">
              <Link
                href="/forgot-password"
                className="text-xs text-violet-600 hover:text-violet-800 hover:underline"
              >
                Forgot your password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full"
            >
              {loading ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </div>

        {/* ── Footer ── */}
        <p className="mt-6 text-center text-sm text-gray-500">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="font-medium text-violet-600 hover:text-violet-800 hover:underline"
          >
            Create one — it&apos;s free
          </Link>
        </p>
      </div>
    </div>
  );
}
