"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, Loader2, Sparkles, BookOpen, ArrowRight } from "lucide-react";
import PostCard from "@/components/posts/PostCard";
import { useAuth } from "@/contexts/AuthContext";
import { estimateReadingTime, cn } from "@/lib/utils";
import { SAMPLE_POSTS, CURATED_COLLECTIONS } from "@/lib/sample-data";
import type { PostSummary } from "@/types";

type LibraryTab = "saved" | "collections";

export default function LibraryPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<LibraryTab>("saved");
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
    if (!user) return;
    let active = true;
    user
      .getIdToken()
      .then((token) =>
        fetch(`/api/users/${user.uid}/bookmarks`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        })
      )
      .then(async (response) => {
        const data = (await response.json()) as {
          posts?: Array<PostSummary & { content: string }>;
          error?: string;
        };
        if (!response.ok) throw new Error(data.error ?? "Could not load your library.");
        if (!active) return;
        setPosts(
          (data.posts ?? []).map((post) => ({
            ...post,
            readingTimeMinutes: estimateReadingTime(post.content),
          }))
        );
        setError("");
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setError(reason instanceof Error ? reason.message : "Could not load your library.");
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [authLoading, user, router]);

  if (authLoading || (user && !loaded)) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-violet-600" />
      </main>
    );
  }
  if (!user) return null;

  return (
    <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
      {/* Header */}
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-violet-700">
          Personal Reading Room
        </p>
        <h1 className="mt-1 text-4xl font-bold font-serif text-[#1a1a2e]">
          Your Library
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          The publications and collections you want to return to and savor.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 mb-8">
        <button
          onClick={() => setTab("saved")}
          className={cn(
            "pb-3 text-sm font-semibold transition-colors border-b-2 -mb-px px-2",
            tab === "saved"
              ? "border-violet-600 text-violet-700"
              : "border-transparent text-gray-400 hover:text-gray-700"
          )}
        >
          Saved Publications ({posts.length})
        </button>
        <button
          onClick={() => setTab("collections")}
          className={cn(
            "pb-3 text-sm font-semibold transition-colors border-b-2 -mb-px px-2",
            tab === "collections"
              ? "border-violet-600 text-violet-700"
              : "border-transparent text-gray-400 hover:text-gray-700"
          )}
        >
          Anthologies &amp; Collections ({CURATED_COLLECTIONS.length})
        </button>
      </div>

      {error && (
        <p role="alert" className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {tab === "saved" ? (
        posts.length ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} initiallyBookmarked />
            ))}
          </div>
        ) : (
          <div className="space-y-10">
            {/* Empty state card */}
            <div className="rounded-3xl border border-dashed border-gray-200 bg-white py-14 px-6 text-center">
              <Bookmark className="mx-auto h-10 w-10 text-violet-300 mb-3" />
              <h2 className="text-xl font-bold font-serif text-[#1a1a2e]">
                Your personal reading shelf is empty
              </h2>
              <p className="mt-2 text-sm text-gray-500 max-w-md mx-auto">
                Whenever you see a story, essay, or poem you want to read later, tap the bookmark icon on any post card.
              </p>
              <Link
                href="/explore"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-800 transition"
              >
                Browse Explore <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Editorial recommendations */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-[#1a1a2e] uppercase tracking-wider">
                  Recommended For Your Library
                </h3>
              </div>
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                {SAMPLE_POSTS.slice(0, 3).map((samplePost) => (
                  <PostCard
                    key={samplePost.id}
                    post={{
                      ...samplePost,
                      readingTimeMinutes: 4,
                    }}
                    showAuthor
                  />
                ))}
              </div>
            </div>
          </div>
        )
      ) : (
        /* Curated Collections Tab */
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {CURATED_COLLECTIONS.map((col) => (
            <div
              key={col.id}
              className="group rounded-2xl bg-white border border-gray-100 p-6 shadow-sm hover:border-violet-200 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start gap-3.5 mb-3">
                  <span className="text-3xl shrink-0">{col.emoji}</span>
                  <div>
                    <h3 className="text-lg font-bold font-serif text-[#1a1a2e] group-hover:text-violet-700 transition">
                      {col.title}
                    </h3>
                    <p className="text-xs text-gray-400">
                      Curated by {col.curatorName} · {col.postCount} publications
                    </p>
                  </div>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed mb-4">
                  {col.description}
                </p>
              </div>
              <Link
                href={`/explore?category=All`}
                className="inline-flex items-center justify-between text-xs font-semibold text-violet-700 pt-3 border-t border-gray-50 group-hover:underline"
              >
                <span>Browse reading list</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
