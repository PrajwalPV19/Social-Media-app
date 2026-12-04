"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Shield, UserRound, UserRoundX } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface AdminUser {
  uid: string;
  username: string;
  displayName: string;
  email?: string;
  role?: "user" | "admin";
  disabled?: boolean;
}

export default function AdminUsersPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadUsers = useCallback(async () => {
    if (!user) return;
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = (await response.json()) as {
        users?: AdminUser[];
        error?: string;
      };
      if (!response.ok) throw new Error(data.error ?? "Could not load users.");
      setUsers(data.users ?? []);
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load users.");
    } finally {
      setLoaded(true);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && (!user || profile?.role !== "admin")) {
      router.replace("/home");
    }
    if (!user || profile?.role !== "admin") return;
    let active = true;
    user
      .getIdToken()
      .then((token) =>
        fetch("/api/admin/users", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        })
      )
      .then(async (response) => {
        const data = (await response.json()) as {
          users?: AdminUser[];
          error?: string;
        };
        if (!response.ok) throw new Error(data.error ?? "Could not load users.");
        if (!active) return;
        setUsers(data.users ?? []);
        setError("");
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setError(reason instanceof Error ? reason.message : "Could not load users.");
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [user, profile, authLoading, router]);

  async function setDisabled(target: AdminUser) {
    if (!user) return;
    setBusyUid(target.uid);
    setError("");
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ uid: target.uid, disabled: !target.disabled }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not update this account.");
      setUsers((current) =>
        current.map((item) =>
          item.uid === target.uid ? { ...item, disabled: !target.disabled } : item
        )
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update this account.");
    } finally {
      setBusyUid(null);
    }
  }

  if (authLoading || (user && profile?.role === "admin" && !loaded)) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-violet-600" />
      </main>
    );
  }
  if (!user || profile?.role !== "admin") return null;

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-violet-700">
        <ArrowLeft className="h-4 w-4" /> Admin dashboard
      </Link>
      <div className="mt-5 flex items-center gap-3">
        <Shield className="h-7 w-7 text-violet-600" />
        <div>
          <h1 className="text-3xl font-semibold text-[#1a1a2e]">User management</h1>
          <p className="mt-1 text-sm text-gray-500">Review accounts and access status.</p>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-6 flex items-center justify-between rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          <button onClick={() => void loadUsers()} className="font-semibold underline">Retry</button>
        </div>
      )}

      <div className="mt-8 overflow-hidden rounded-2xl border border-gray-100 bg-white">
        {users.length ? users.map((account) => (
          <div key={account.uid} className="flex flex-col gap-3 border-b border-gray-100 p-5 last:border-0 sm:flex-row sm:items-center">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-700">
              <UserRound className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-[#1a1a2e]">{account.displayName || "Unnamed account"}</p>
                {account.role === "admin" && (
                  <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-violet-700">Admin</span>
                )}
                {account.disabled && (
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-red-700">Disabled</span>
                )}
              </div>
              <p className="mt-1 truncate text-sm text-gray-500">
                @{account.username} {account.email ? `· ${account.email}` : ""}
              </p>
            </div>
            {account.role !== "admin" && (
              <button
                onClick={() => void setDisabled(account)}
                disabled={busyUid === account.uid}
                className={`inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-medium disabled:opacity-50 ${
                  account.disabled
                    ? "border-green-200 text-green-700 hover:bg-green-50"
                    : "border-red-200 text-red-700 hover:bg-red-50"
                }`}
              >
                {busyUid === account.uid ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserRoundX className="h-4 w-4" />
                )}
                {account.disabled ? "Restore access" : "Disable account"}
              </button>
            )}
          </div>
        )) : (
          <div className="py-16 text-center text-sm text-gray-500">No user accounts found.</div>
        )}
      </div>
    </main>
  );
}
