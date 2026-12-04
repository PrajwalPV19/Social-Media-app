"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { formatRelativeTime } from "@/lib/utils";

interface Report {
  id: string;
  targetType: string;
  targetId: string;
  reason: string;
  details?: string;
  status: string;
  reporterId: string;
  createdAt?: { seconds?: number; _seconds?: number } | null;
}

function reportDate(report: Report): Date | null {
  const seconds = report.createdAt?.seconds ?? report.createdAt?._seconds;
  return typeof seconds === "number" ? new Date(seconds * 1000) : null;
}

export default function AdminReportsPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [reportsLoading, setReportsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadReports = useCallback(async () => {
    if (!user) return;
    setReportsLoading(true);
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/admin/reports", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = (await response.json()) as {
        reports?: Report[];
        error?: string;
      };
      if (!response.ok) throw new Error(data.error ?? "Could not load reports.");
      setReports(data.reports ?? []);
      setError("");
    } catch (reason) {
      console.error("Failed to load admin reports:", reason);
      setError(reason instanceof Error ? reason.message : "Could not load reports.");
    } finally {
      setReportsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && (!user || profile?.role !== "admin")) {
      router.replace("/home");
    }
  }, [user, profile, authLoading, router]);

  useEffect(() => {
    if (!user || profile?.role !== "admin") return;
    let active = true;
    user
      .getIdToken()
      .then((token) =>
        fetch("/api/admin/reports", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        })
      )
      .then(async (response) => {
        const data = (await response.json()) as {
          reports?: Report[];
          error?: string;
        };
        if (!response.ok) throw new Error(data.error ?? "Could not load reports.");
        if (!active) return;
        setReports(data.reports ?? []);
        setError("");
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setError(reason instanceof Error ? reason.message : "Could not load reports.");
      })
      .finally(() => {
        if (active) setReportsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, profile]);

  async function handleAction(
    reportId: string,
    status: "resolved" | "reviewed",
    action?: "hide_content" | "restore_content" | "disable_user" | "no_action",
    targetId?: string
  ) {
    if (!user) return;
    setActionLoading(reportId);
    setError("");
    try {
      const token = await user.getIdToken();
      const response = await fetch(`/api/admin/reports?reportId=${encodeURIComponent(reportId)}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status, action, targetId }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not update this report.");
      await loadReports();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update this report.");
    } finally {
      setActionLoading(null);
    }
  }

  const reasonLabel: Record<string, string> = {
    spam: "Spam",
    harassment: "Harassment",
    misinformation: "Misinformation",
    inappropriate: "Inappropriate Content",
    other: "Other",
  };

  if (authLoading || (user && profile?.role === "admin" && reportsLoading)) {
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
      <div className="mt-5 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-[#1a1a2e]">Content reports</h1>
          <p className="mt-1 text-sm text-gray-500">
            {reports.filter((report) => report.status === "pending").length} pending
          </p>
        </div>
        <button
          onClick={() => void loadReports()}
          disabled={reportsLoading}
          className="rounded-full border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:border-violet-300 hover:text-violet-700 disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {reportsLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-violet-600" />
        </div>
      ) : reports.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
          <CheckCircle className="mx-auto h-10 w-10 text-green-400" />
          <p className="mt-3 text-sm text-gray-500">No reports to review.</p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {reports.map((report) => (
            <article key={report.id} className="rounded-2xl border border-gray-100 bg-white p-5">
              <div className="flex flex-col justify-between gap-5 sm:flex-row">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      report.status === "pending"
                        ? "bg-red-50 text-red-700"
                        : "bg-green-50 text-green-700"
                    }`}>
                      {report.status}
                    </span>
                    <span className="text-xs text-gray-400">
                      {reportDate(report) ? formatRelativeTime(reportDate(report)!) : ""}
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#1a1a2e]">
                    {reasonLabel[report.reason] ?? report.reason} · {report.targetType}
                  </p>
                  {report.details && <p className="mt-2 text-sm text-gray-600">{report.details}</p>}
                  {report.targetType === "post" && (
                    <Link href={`/post/${report.targetId}`} target="_blank" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-violet-700 hover:underline">
                      View publication <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </div>
                {report.status === "pending" && (
                  <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col">
                    {report.targetType === "post" && (
                      <button
                        onClick={() => void handleAction(report.id, "resolved", "hide_content", report.targetId)}
                        disabled={actionLoading === report.id}
                        className="rounded-full bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        Hide publication
                      </button>
                    )}
                    {report.targetType === "user" && (
                      <button
                        onClick={() => void handleAction(report.id, "resolved", "disable_user", report.targetId)}
                        disabled={actionLoading === report.id}
                        className="rounded-full bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        Disable account
                      </button>
                    )}
                    <button
                      onClick={() => void handleAction(report.id, "resolved", "no_action")}
                      disabled={actionLoading === report.id}
                      className="rounded-full border border-gray-200 px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
