/**
 * Admin moderation pages
 */
"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Shield,
  FileText,
  Users,
  AlertTriangle,
  Loader2,
} from "lucide-react";

interface AdminStats {
  publishedPosts: number;
  totalUsers: number;
  pendingReports: number;
}

export default function AdminPage() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    if (!loading && (!user || profile?.role !== "admin")) {
      router.replace("/home");
    }
  }, [user, profile, loading, router]);

  useEffect(() => {
    if (user && profile?.role === "admin") {
      user.getIdToken().then((token) => {
        fetch("/api/admin/stats", {
          headers: { Authorization: `Bearer ${token}` },
        })
          .then((r) => r.json())
          .then((data) => {
            setStats(data.stats);
            setStatsLoading(false);
          })
          .catch(() => setStatsLoading(false));
      });
    }
  }, [user, profile]);

  if (loading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  if (profile.role !== "admin") return null;

  const statCards = [
    {
      label: "Published Posts",
      value: stats?.publishedPosts ?? "—",
      icon: FileText,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Total Users",
      value: stats?.totalUsers ?? "—",
      icon: Users,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      label: "Pending Reports",
      value: stats?.pendingReports ?? "—",
      icon: AlertTriangle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <div className="max-w-5xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Shield className="text-violet-600" size={28} />
          <div>
            <h1 className="text-3xl font-bold text-[#1a1a2e]" style={{ fontFamily: "var(--font-heading)" }}>
              Admin Dashboard
            </h1>
            <p className="text-gray-500 text-sm">QUILLORA moderation & management</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          {statCards.map((card) => (
            <div key={card.label} className="bg-white rounded-xl border border-gray-100 p-6 flex items-center gap-4">
              <div className={`${card.bg} p-3 rounded-lg`}>
                <card.icon className={card.color} size={22} />
              </div>
              <div>
                <div className="text-2xl font-bold text-[#1a1a2e]">
                  {statsLoading ? (
                    <span className="inline-block w-8 h-6 bg-gray-100 animate-pulse rounded" />
                  ) : (
                    card.value
                  )}
                </div>
                <div className="text-sm text-gray-500">{card.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/admin/reports"
            className="bg-white border border-gray-100 rounded-xl p-6 hover:border-violet-200 hover:shadow-sm transition-all group"
          >
            <div className="flex items-center gap-3 mb-2">
              <AlertTriangle className="text-red-500 group-hover:text-red-600" size={20} />
              <h2 className="font-semibold text-[#1a1a2e]">Review Reports</h2>
            </div>
            <p className="text-sm text-gray-500">
              Review and resolve content reports submitted by users.
            </p>
          </Link>
          <Link
            href="/admin/users"
            className="bg-white border border-gray-100 rounded-xl p-6 hover:border-violet-200 hover:shadow-sm transition-all group"
          >
            <div className="flex items-center gap-3 mb-2">
              <Users className="text-blue-500 group-hover:text-blue-600" size={20} />
              <h2 className="font-semibold text-[#1a1a2e]">Manage Users</h2>
            </div>
            <p className="text-sm text-gray-500">
              View and manage user accounts and permissions.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
