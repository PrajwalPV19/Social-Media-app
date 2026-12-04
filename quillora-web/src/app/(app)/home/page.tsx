/**
 * Home Feed page — personalized posts feed with filter tabs and sidebar.
 */
"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, TrendingUp, Users, BookOpen } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn, POST_CATEGORIES } from "@/lib/utils";
import {
  getPublishedPosts,
  getTrendingPosts,
} from "@/lib/firestore/posts";
import { getFollowingIds, toggleFollow } from "@/lib/firestore/social";
import { SAMPLE_WRITERS, SAMPLE_POSTS } from "@/lib/sample-data";
import PostCard from "@/components/posts/PostCard";
import PostCardSkeleton from "@/components/posts/PostCardSkeleton";
import type { Post, FeedFilter } from "@/types";
import type { QueryDocumentSnapshot } from "firebase/firestore";
import type { User } from "firebase/auth";

interface FeedPageData {
  posts: Post[];
  lastDoc: QueryDocumentSnapshot | null;
  hasMore: boolean;
  followingEmpty: boolean;
}

async function fetchFeedPage(
  user: User,
  filter: FeedFilter,
  cursor?: QueryDocumentSnapshot
): Promise<FeedPageData> {
  if (filter === "trending") {
    return {
      posts: (await getTrendingPosts()) as Post[],
      lastDoc: null,
      hasMore: false,
      followingEmpty: false,
    };
  }
  if (filter === "following") {
    const ids = await getFollowingIds(user.uid);
    if (ids.length === 0) {
      return { posts: [], lastDoc: null, hasMore: false, followingEmpty: true };
    }
    let result = await getPublishedPosts(undefined, cursor);
    let posts = (result.posts as Post[]).filter((post) =>
      ids.includes(post.authorId)
    );
    let pagesFetched = 1;
    while (posts.length === 0 && result.hasMore && pagesFetched < 5) {
      result = await getPublishedPosts(undefined, result.lastDoc ?? undefined);
      posts = (result.posts as Post[]).filter((post) =>
        ids.includes(post.authorId)
      );
      pagesFetched += 1;
    }
    return {
      posts,
      lastDoc: result.lastDoc,
      hasMore: result.hasMore,
      followingEmpty: false,
    };
  }
  const result = await getPublishedPosts(undefined, cursor);
  return {
    posts: result.posts as Post[],
    lastDoc: result.lastDoc,
    hasMore: result.hasMore,
    followingEmpty: false,
  };
}

const FILTERS: { key: FeedFilter; label: string; icon: React.ReactNode }[] = [
  { key: "latest", label: "Latest", icon: <Sparkles className="w-4 h-4" /> },
  {
    key: "following",
    label: "Following",
    icon: <Users className="w-4 h-4" />,
  },
  {
    key: "trending",
    label: "Trending",
    icon: <TrendingUp className="w-4 h-4" />,
  },
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function HomePage() {
  const { user, profile, loading: authLoading } = useAuth();
  const router = useRouter();

  const [filter, setFilter] = useState<FeedFilter>("latest");
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const lastDocRef = useRef<QueryDocumentSnapshot | null>(null);
  const [followingEmpty, setFollowingEmpty] = useState(false);
  const [followedWriters, setFollowedWriters] = useState<Set<string>>(new Set());

  // Load existing followed IDs
  useEffect(() => {
    if (!user) return;
    getFollowingIds(user.uid)
      .then((ids) => setFollowedWriters(new Set(ids)))
      .catch(() => {});
  }, [user]);

  const handleToggleFollow = async (writerId: string) => {
    if (!user) return;
    const isCurrentlyFollowed = followedWriters.has(writerId);
    setFollowedWriters((prev) => {
      const next = new Set(prev);
      if (isCurrentlyFollowed) next.delete(writerId);
      else next.add(writerId);
      return next;
    });

    try {
      await toggleFollow(user.uid, writerId);
    } catch {
      // Revert if network error
      setFollowedWriters((prev) => {
        const next = new Set(prev);
        if (isCurrentlyFollowed) next.add(writerId);
        else next.delete(writerId);
        return next;
      });
    }
  };

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetchFeedPage(user, filter)
      .then((result) => {
        if (!active) return;
        setPosts(result.posts);
        setFollowingEmpty(result.followingEmpty);
        setHasMore(result.hasMore);
        lastDocRef.current = result.lastDoc;
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error("Failed to load feed:", error);
        setLoadError("We couldn’t load your feed. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filter, user]);

  const handleLoadMore = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const result = await fetchFeedPage(user, filter, lastDocRef.current ?? undefined);
      setPosts((current) => [...current, ...result.posts]);
      setFollowingEmpty(result.followingEmpty);
      setHasMore(result.hasMore);
      lastDocRef.current = result.lastDoc;
      setLoadError(null);
    } catch (error) {
      console.error("Failed to load more feed posts:", error);
      setLoadError("We couldn’t load more posts. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (nextFilter: FeedFilter) => {
    if (filter === nextFilter) return;
    setLoading(true);
    setPosts([]);
    lastDocRef.current = null;
    setFollowingEmpty(false);
    setFilter(nextFilter);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Page header */}
        <div className="mb-8">
          <p className="text-sm text-gray-500 mb-1">
            {getGreeting()}, {profile?.displayName ?? "reader"} 👋
          </p>
          <h1 className="text-3xl font-bold text-[#1a1a2e] font-serif">
            Your Feed
          </h1>
        </div>

        <div className="flex gap-10">
          {/* ── Main feed ────────────────────────────────── */}
          <main className="flex-1 min-w-0">
            {/* Filter tabs */}
            <div className="flex items-center gap-1 border-b border-gray-200 mb-6">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => handleFilterChange(f.key)}
                  className={cn(
                    "flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px",
                    filter === f.key
                      ? "border-violet-600 text-violet-700"
                      : "border-transparent text-gray-500 hover:text-[#1a1a2e]"
                  )}
                >
                  {f.icon}
                  {f.label}
                </button>
              ))}
            </div>

            {/* Post list */}
            {loadError ? (
              <div className="py-16 text-center">
                <p className="text-sm text-red-600">{loadError}</p>
                <button
                  onClick={() => {
                    if (user) {
                      setLoading(true);
                      void fetchFeedPage(user, filter)
                        .then((result) => {
                          setPosts(result.posts);
                          setFollowingEmpty(result.followingEmpty);
                          setHasMore(result.hasMore);
                          lastDocRef.current = result.lastDoc;
                          setLoadError(null);
                        })
                        .catch((error: unknown) => {
                          console.error("Failed to load feed:", error);
                          setLoadError("We couldn’t load your feed. Please try again.");
                        })
                        .finally(() => setLoading(false));
                    }
                  }}
                  className="mt-4 rounded-full border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:border-violet-300 hover:text-violet-700"
                >
                  Try again
                </button>
              </div>
            ) : loading && posts.length === 0 ? (
              <div className="space-y-0">
                {Array.from({ length: 5 }).map((_, i) => (
                  <PostCardSkeleton key={i} />
                ))}
              </div>
            ) : followingEmpty ? (
              <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
                <BookOpen className="w-12 h-12 text-violet-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-[#1a1a2e] mb-2 font-serif">
                  Your following feed is ready to grow
                </h3>
                <p className="text-gray-500 text-sm max-w-md mx-auto mb-6">
                  Follow authors to have their latest articles, poems, and stories delivered directly to your feed.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 text-left">
                  {SAMPLE_WRITERS.slice(0, 3).map((w) => (
                    <div key={w.uid} className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 flex flex-col justify-between">
                      <div className="flex items-center gap-2.5 mb-2">
                        <img src={w.avatarUrl} alt={w.displayName} className="w-9 h-9 rounded-full object-cover" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1a1a2e] truncate">{w.displayName}</p>
                          <p className="text-[10px] text-gray-400">@{w.username}</p>
                        </div>
                      </div>
                      <p className="text-xs text-gray-600 line-clamp-2 mb-3">{w.bio}</p>
                      <button
                        onClick={() => handleToggleFollow(w.uid)}
                        className={cn(
                          "w-full text-xs py-1.5 rounded-lg font-medium transition",
                          followedWriters.has(w.uid)
                            ? "bg-gray-200 text-gray-700"
                            : "bg-violet-600 text-white hover:bg-violet-700"
                        )}
                      >
                        {followedWriters.has(w.uid) ? "Following" : "+ Follow"}
                      </button>
                    </div>
                  ))}
                </div>
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-2 bg-violet-600 text-white px-5 py-2.5 rounded-full text-sm font-medium hover:bg-violet-700 transition-colors"
                >
                  Discover More Writers
                </Link>
              </div>
            ) : posts.length === 0 ? (
              <div className="space-y-6">
                <div className="rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50/80 via-white to-amber-50/40 p-6 shadow-sm">
                  <div className="flex items-center gap-2 text-violet-700 text-xs font-bold uppercase tracking-wider mb-2">
                    <Sparkles className="w-4 h-4 text-violet-600" />
                    Curated Literary Showcase
                  </div>
                  <h3 className="text-xl font-bold text-[#1a1a2e] mb-1 font-serif">
                    Welcome to the QUILLORA Reading Circle
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed max-w-xl">
                    Handpicked essays, speculative fiction, and poems from our literary authors to inspire your writing and reading journey.
                  </p>
                </div>
                <div>
                  {SAMPLE_POSTS.map((samplePost) => (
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
            ) : (
              <>
                <div>
                  {posts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={{
                        ...post,
                        readingTimeMinutes: post.readingTimeMinutes ?? 1,
                      }}
                      showAuthor
                    />
                  ))}
                </div>

                {hasMore && (
                  <div className="flex justify-center mt-8">
                    <button
                      onClick={handleLoadMore}
                      disabled={loading}
                      className="px-6 py-2.5 border border-gray-300 rounded-full text-sm font-medium text-gray-700 hover:border-violet-400 hover:text-violet-700 transition-colors disabled:opacity-50"
                    >
                      {loading ? "Loading…" : "Load more"}
                    </button>
                  </div>
                )}
              </>
            )}
          </main>

          {/* ── Right Sidebar ─────────────────────────── */}
          <aside className="hidden lg:block w-64 shrink-0 space-y-8 pt-1">
            {/* Trending Topics */}
            <div>
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
                Trending Topics
              </h2>
              <ul className="space-y-2">
                {POST_CATEGORIES.filter((c) => c !== "Other").map((cat) => (
                  <li key={cat}>
                    <Link
                      href={`/explore?category=${encodeURIComponent(cat)}`}
                      className="flex items-center justify-between group text-sm text-gray-700 hover:text-violet-700 transition-colors py-1"
                    >
                      <span className="group-hover:underline underline-offset-2">
                        {cat}
                      </span>
                      <span className="text-gray-300 group-hover:text-violet-400 text-xs">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Discover Writers */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                  Discover Writers
                </h2>
                <Link
                  href="/explore#writers"
                  className="text-xs font-semibold text-violet-600 hover:text-violet-800"
                >
                  All →
                </Link>
              </div>
              <div className="space-y-3.5">
                {SAMPLE_WRITERS.slice(0, 5).map((writer) => (
                  <div key={writer.uid} className="flex items-start justify-between gap-2.5 group">
                    <Link
                      href={`/profile/${writer.username}`}
                      className="flex items-start gap-2.5 min-w-0"
                    >
                      <img
                        src={writer.avatarUrl}
                        alt={writer.displayName}
                        className="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-gray-100 group-hover:ring-violet-300 transition"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#1a1a2e] group-hover:text-violet-700 truncate leading-tight">
                          {writer.displayName}
                        </p>
                        <p className="text-[10px] text-gray-400 truncate">
                          @{writer.username}
                        </p>
                        <span className="inline-block mt-0.5 text-[9px] text-violet-600 font-medium bg-violet-50 px-1 rounded">
                          {writer.genre}
                        </span>
                      </div>
                    </Link>
                    <button
                      onClick={() => handleToggleFollow(writer.uid)}
                      className={cn(
                        "text-[11px] px-2 py-0.5 rounded-full font-medium transition shrink-0",
                        followedWriters.has(writer.uid)
                          ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          : "bg-violet-50 text-violet-700 hover:bg-violet-600 hover:text-white"
                      )}
                    >
                      {followedWriters.has(writer.uid) ? "Following" : "Follow"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
