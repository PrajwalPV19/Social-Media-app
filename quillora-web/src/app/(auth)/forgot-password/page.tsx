"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "firebase/auth";
import { ArrowLeft, Feather, Loader2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { auth } from "@/lib/firebase/client";
import { isFirebaseConfigured } from "@/lib/firebase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (!isFirebaseConfigured) {
        throw new Error("Password recovery is not configured. Add Firebase settings to quillora-web/.env.local.");
      }
      await sendPasswordResetEmail(auth, email.trim());
      setSent(true);
    } catch (reason) {
      console.error("Password reset request failed:", reason);
      setError(
        reason instanceof Error && !reason.message.includes("auth/")
          ? reason.message
          : "We couldn’t send a reset email. Check the address and try again."
      );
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
          <h1 className="text-3xl font-bold text-[#1a1a2e]">Reset your password</h1>
          <p className="mt-2 text-sm text-gray-500">
            We’ll email you a secure link to choose a new one.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-gray-100 bg-white p-8 shadow-sm"
        >
          {sent ? (
            <p role="status" className="rounded-lg border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-800">
              If an account exists for that address, a password reset link is on its way.
            </p>
          ) : (
            <>
              {error && (
                <p role="alert" className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </p>
              )}
              <Input
                label="Email address"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                  </span>
                ) : (
                  "Send reset link"
                )}
              </Button>
            </>
          )}
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-sm font-medium text-violet-700 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to sign in
          </Link>
        </form>
      </div>
    </main>
  );
}
