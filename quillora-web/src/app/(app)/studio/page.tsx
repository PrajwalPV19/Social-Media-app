"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  FileText,
  Loader2,
  PenLine,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { formatRelativeTime } from "@/lib/utils";
import type { Post, PostStatus } from "@/types";

type StudioPost = Omit<Post, "createdAt"> & {
  createdAt?: { seconds?: number; _seconds?: number } | null;
};

function createdAtDate(post: StudioPost): Date | null {
  const seconds = post.createdAt?.seconds ?? post.createdAt?._seconds;
  return typeof seconds === "number" ? new Date(seconds * 1000) : null;
}

export default function StudioPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [posts, setPosts] = useState<StudioPost[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busyPostId, setBusyPostId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadPosts = useCallback(async () => {
    if (!user) return;
    try {
      const token = await user.getIdToken();
      const response = await fetch(
        `/api/users/${user.uid}/posts?includeDrafts=1`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }
      );
      const data = (await response.json()) as {
        posts?: StudioPost[];
        error?: string;
      };
      if (!response.ok) throw new Error(data.error ?? "Could not load your studio.");
      setPosts(data.posts ?? []);
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load your studio.");
    } finally {
      setLoaded(true);
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
    if (!user) return;
    let active = true;
    user
      .getIdToken()
      .then((token) =>
        fetch(`/api/users/${user.uid}/posts?includeDrafts=1`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        })
      )
      .then(async (response) => {
        const data = (await response.json()) as {
          posts?: StudioPost[];
          error?: string;
        };
        if (!response.ok) throw new Error(data.error ?? "Could not load your studio.");
        if (!active) return;
        setPosts(data.posts ?? []);
        setError("");
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setError(reason instanceof Error ? reason.message : "Could not load your studio.");
      })
      .finally(() => {
        if (active) {
          setLoaded(true);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [authLoading, user, router]);

  async function updatePost(postId: string, updates: { status?: PostStatus; delete?: boolean }) {
    if (!user) return;
    setBusyPostId(postId);
    setError("");
    try {
      const token = await user.getIdToken();
      const response = await fetch(`/api/posts/${postId}`, {
        method: updates.delete ? "DELETE" : "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          ...(updates.delete ? {} : { "Content-Type": "application/json" }),
        },
        body: updates.delete ? undefined : JSON.stringify({ status: updates.status }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not update publication.");
      await loadPosts();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update publication.");
    } finally {
      setBusyPostId(null);
    }
  }

  if (authLoading || (user && !loaded)) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-violet-600" />
      </main>
    );
  }
  if (!user) return null;

  const drafts = posts.filter((post) => post.status === "draft");
  const published = posts.filter((post) => post.status === "published");
  const archived = posts.filter((post) => post.status === "archived");

  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-violet-700">Your creative space</p>
          <h1 className="mt-1 text-4xl font-semibold text-[#1a1a2e]">Writing Studio</h1>
          <p className="mt-2 text-sm text-gray-500">
            Keep your drafts close and share your finished work with the community.
          </p>
        </div>
        <Link
          href="/studio/new"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-violet-700 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-800"
        >
          <Plus className="h-4 w-4" /> New publication
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-3 sm:max-w-xl">
        {[
          ["Drafts", drafts.length],
          ["Published", published.length],
          ["Archived", archived.length],
        ].map(([label, count]) => (
          <div key={label} className="rounded-2xl border border-gray-100 bg-white p-4">
            <p className="text-2xl font-semibold text-[#1a1a2e]">{count}</p>
            <p className="mt-1 text-xs text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      {error && (
        <div role="alert" className="mt-6 flex items-center justify-between rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          <button onClick={() => void loadPosts()} className="font-semibold underline">Retry</button>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-violet-600" />
        </div>
      ) : posts.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-gray-200 bg-white py-20 text-center">
          <PenLine className="mx-auto h-10 w-10 text-gray-300" />
          <h2 className="mt-4 text-xl font-semibold text-[#1a1a2e]">Your next story starts here.</h2>
          <p className="mt-2 text-sm text-gray-500">Create a draft and give your ideas somewhere to grow.</p>
          <Link href="/studio/new" className="mt-6 inline-flex items-center gap-2 rounded-full bg-violet-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-800">
            Start writing <Plus className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <section className="mt-10 space-y-3">
          {posts.map((post) => (
            <article key={post.id} className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-5 sm:flex-row sm:items-center sm:px-6">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
                    post.status === "published"
                      ? "bg-green-50 text-green-700"
                      : post.status === "archived"
                        ? "bg-gray-100 text-gray-600"
                        : "bg-amber-50 text-amber-700"
                  }`}>
                    {post.status}
                  </span>
                  <span className="text-xs text-gray-400">{post.category}</span>
                  <span className="text-xs text-gray-400">{post.type}</span>
                </div>
                <h2 className="mt-2 truncate text-lg font-semibold text-[#1a1a2e]">
                  {post.title || "Untitled"}
                </h2>
                <p className="mt-1 line-clamp-1 text-sm text-gray-500">
                  {post.excerpt || "No excerpt yet."}
                </p>
                <p className="mt-2 text-xs text-gray-400">
                  Updated {createdAtDate(post) ? formatRelativeTime(createdAtDate(post)!) : "recently"}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {post.status === "published" && (
                  <Link href={`/post/${post.id}`} className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:border-violet-300 hover:text-violet-700">
                    Read <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
                {post.status === "draft" && (
                  <>
                    <Link
                      href={`/studio/new?edit=${encodeURIComponent(post.id)}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:border-violet-300 hover:text-violet-700"
                    >
                      <PenLine className="h-3.5 w-3.5" /> Edit
                    </Link>
                    <button
                      onClick={() => void updatePost(post.id, { status: "published" })}
                      disabled={busyPostId === post.id}
                      className="inline-flex items-center gap-1.5 rounded-full bg-violet-700 px-3 py-2 text-xs font-medium text-white hover:bg-violet-800 disabled:opacity-50"
                    >
                      {busyPostId === post.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                      Publish
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm("Delete this draft permanently?")) {
                          void updatePost(post.id, { delete: true });
                        }
                      }}
                      disabled={busyPostId === post.id}
                      aria-label={`Delete ${post.title || "untitled draft"}`}
                      className="rounded-full border border-gray-200 p-2 text-gray-400 hover:border-red-200 hover:text-red-600 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                )}
                {post.status === "archived" && (
                  <button
                    onClick={() => void updatePost(post.id, { status: "published" })}
                    disabled={busyPostId === post.id}
                    className="rounded-full border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:border-violet-300 hover:text-violet-700 disabled:opacity-50"
                  >
                    Republish
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
