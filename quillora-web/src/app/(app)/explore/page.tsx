/**
 * Explore page — public discovery hub with category grid + curated collections + trending tags + search + post feed.
 */
"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Search, X, Sparkles, BookOpen, Hash, ArrowRight, Quote } from "lucide-react";
import { cn } from "@/lib/utils";
import { getPublishedPosts } from "@/lib/firestore/posts";
import {
  SAMPLE_WRITERS,
  SAMPLE_POSTS,
  CURATED_COLLECTIONS,
  TRENDING_TAGS,
} from "@/lib/sample-data";
import PostCard from "@/components/posts/PostCard";
import PostCardSkeleton from "@/components/posts/PostCardSkeleton";
import type { Post, PostCategory } from "@/types";

// ─── Category config ──────────────────────────────────────────────────────────

interface CategoryConfig {
  name: PostCategory | "All";
  emoji: string;
  color: string;
  textColor: string;
}

const CATEGORIES: CategoryConfig[] = [
  {
    name: "All",
    emoji: "🌐",
    color: "bg-gray-100 hover:bg-gray-200",
    textColor: "text-gray-700",
  },
  {
    name: "Fiction",
    emoji: "📖",
    color: "bg-indigo-50 hover:bg-indigo-100",
    textColor: "text-indigo-700",
  },
  {
    name: "Technology",
    emoji: "💻",
    color: "bg-blue-50 hover:bg-blue-100",
    textColor: "text-blue-700",
  },
  {
    name: "Science",
    emoji: "🔬",
    color: "bg-green-50 hover:bg-green-100",
    textColor: "text-green-700",
  },
  {
    name: "Education",
    emoji: "🎓",
    color: "bg-amber-50 hover:bg-amber-100",
    textColor: "text-amber-700",
  },
  {
    name: "Poetry",
    emoji: "✍️",
    color: "bg-pink-50 hover:bg-pink-100",
    textColor: "text-pink-700",
  },
  {
    name: "Personal Development",
    emoji: "🌱",
    color: "bg-emerald-50 hover:bg-emerald-100",
    textColor: "text-emerald-700",
  },
  {
    name: "History",
    emoji: "🏛️",
    color: "bg-orange-50 hover:bg-orange-100",
    textColor: "text-orange-700",
  },
  {
    name: "Book Reviews",
    emoji: "📚",
    color: "bg-red-50 hover:bg-red-100",
    textColor: "text-red-700",
  },
];

// ─── Inner component (uses useSearchParams) ───────────────────────────────────

function ExploreContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCategory = searchParams.get("category") ?? "All";

  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialCategory
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadPosts = useCallback(async (cat: string) => {
    try {
      const isAll = cat === "All";
      const result = await getPublishedPosts(
        isAll ? undefined : (cat as PostCategory)
      );
      setAllPosts(result.posts as Post[]);
      setLoadError(null);
    } catch (error) {
      console.error("Failed to load explore posts:", error);
      setLoadError("We couldn’t load publications. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load + load on category change
  useEffect(() => {
    let active = true;
    getPublishedPosts(
      selectedCategory === "All"
        ? undefined
        : (selectedCategory as PostCategory)
    )
      .then((result) => {
        if (!active) return;
        setAllPosts(result.posts as Post[]);
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error("Failed to load explore posts:", error);
        setLoadError("We couldn’t load publications. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCategory]);

  function handleCategorySelect(cat: string) {
    if (cat !== selectedCategory) setLoading(true);
    setSelectedCategory(cat);
    setSearchQuery("");
    const params = new URLSearchParams();
    if (cat !== "All") params.set("category", cat);
    router.replace(`/explore?${params.toString()}`, { scroll: false });
  }

  // Fallback to sample posts if collection is empty for this category
  const basePosts =
    allPosts.length > 0
      ? allPosts
      : selectedCategory === "All"
      ? SAMPLE_POSTS
      : SAMPLE_POSTS.filter((p) => p.category === selectedCategory);

  // Client-side search filter (prefix / substring match on title, content, or tags)
  const queryLower = searchQuery.trim().toLowerCase();
  const displayedPosts = queryLower
    ? basePosts.filter(
        (p) =>
          p.title.toLowerCase().includes(queryLower) ||
          p.authorName.toLowerCase().includes(queryLower) ||
          (p.tags && p.tags.some((t) => t.toLowerCase().includes(queryLower)))
      )
    : basePosts;

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 mb-2">
            The Public Commons
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-[#1a1a2e] font-serif mb-3">
            Explore QUILLORA
          </h1>
          <p className="text-gray-500 text-base max-w-lg mx-auto">
            Discover original essays, speculative stories, poetry suites, and the voices shaping tomorrow’s literature.
          </p>
        </div>

        {/* Search bar */}
        <div className="relative mb-8 max-w-lg mx-auto">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search across ${selectedCategory === "All" ? "all publications & tags" : selectedCategory}…`}
            className="w-full pl-10 pr-10 py-3 text-sm border border-gray-200 rounded-full bg-white text-[#1a1a2e] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition shadow-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Trending Tags pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 no-scrollbar">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-400 shrink-0 flex items-center gap-1">
            <Hash className="w-3.5 h-3.5 text-violet-500" /> Trending:
          </span>
          {TRENDING_TAGS.map((t) => (
            <button
              key={t.tag}
              onClick={() => setSearchQuery(t.tag)}
              className={cn(
                "text-xs px-3 py-1 rounded-full whitespace-nowrap transition-colors shrink-0",
                searchQuery.toLowerCase() === t.tag.toLowerCase()
                  ? "bg-violet-600 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-violet-300 hover:text-violet-700"
              )}
            >
              #{t.tag} <span className="text-[10px] opacity-70">({t.postCount})</span>
            </button>
          ))}
        </div>

        {/* Category Grid */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 mb-10">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => handleCategorySelect(cat.name)}
                className={cn(
                  "flex flex-col items-center justify-center gap-1.5 py-4 px-2 rounded-xl transition-all text-center border",
                  cat.color,
                  cat.textColor,
                  isActive
                    ? "ring-2 ring-violet-500 ring-offset-2 shadow-md border-violet-200"
                    : "border-gray-100 shadow-sm"
                )}
              >
                <span className="text-2xl leading-none">{cat.emoji}</span>
                <span className="text-xs font-semibold leading-tight">
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Curated Collections Shelf (Only shown when viewing All and no search) */}
        {selectedCategory === "All" && !searchQuery && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-violet-600" />
                <h2 className="text-sm font-bold text-[#1a1a2e] uppercase tracking-widest">
                  Curated Reading Collections
                </h2>
              </div>
              <span className="text-xs text-gray-400">
                {CURATED_COLLECTIONS.length} anthologies
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CURATED_COLLECTIONS.map((col) => (
                <div
                  key={col.id}
                  onClick={() => setSearchQuery(col.title.split(" ")[0])}
                  className="group rounded-2xl bg-white border border-gray-100 p-5 shadow-sm hover:border-violet-200 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2.5 mb-2">
                      <span className="text-2xl">{col.emoji}</span>
                      <div>
                        <h3 className="text-base font-bold font-serif text-[#1a1a2e] group-hover:text-violet-700 transition">
                          {col.title}
                        </h3>
                        <p className="text-[11px] text-gray-400">
                          {col.postCount} works · By {col.curatorName}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed mb-3">
                      {col.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-violet-600 pt-2 border-t border-gray-50">
                    <span>Explore anthology</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Featured Literary Voices (10 authors) */}
        {selectedCategory === "All" && !searchQuery && (
          <div className="mb-12" id="writers">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                Featured Literary Voices
              </h2>
              <span className="text-xs text-gray-400">
                {SAMPLE_WRITERS.length} authors
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {SAMPLE_WRITERS.map((writer) => (
                <div
                  key={writer.uid}
                  className="group relative rounded-2xl border border-gray-100 bg-white p-4 shadow-sm hover:border-violet-200 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start gap-3 mb-2.5">
                      <img
                        src={writer.avatarUrl}
                        alt={writer.displayName}
                        className="w-11 h-11 rounded-full object-cover ring-2 ring-violet-100 shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#1a1a2e] group-hover:text-violet-700 truncate">
                          {writer.displayName}
                        </h3>
                        <p className="text-xs text-gray-400 truncate">
                          @{writer.username}
                        </p>
                        <span className="inline-block mt-0.5 text-[10px] font-medium text-violet-700 bg-violet-50 px-2 py-0.5 rounded-full">
                          {writer.genre}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed mb-2.5">
                      {writer.bio}
                    </p>
                    {writer.featuredQuote && (
                      <p className="text-[11px] text-gray-400 italic line-clamp-1 mb-2">
                        &ldquo;{writer.featuredQuote}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-gray-50 text-[11px] text-gray-500">
                    <span>{writer.followerCount.toLocaleString()} readers</span>
                    <Link
                      href={`/profile/${writer.username}`}
                      className="font-semibold text-violet-600 group-hover:underline"
                    >
                      View profile →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Divider + section heading */}
        <div className="flex items-center gap-3 mb-6">
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">
            {searchQuery
              ? `Results for "${searchQuery}" (${displayedPosts.length})`
              : selectedCategory === "All"
              ? "All Publications"
              : `${selectedCategory} Publications`}
          </h2>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        {/* Post list */}
        {loadError ? (
          <div className="py-16 text-center">
            <p className="text-sm text-red-600">{loadError}</p>
            <button
              onClick={() => {
                setLoading(true);
                void loadPosts(selectedCategory);
              }}
              className="mt-4 rounded-full border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:border-violet-300 hover:text-violet-700"
            >
              Try again
            </button>
          </div>
        ) : loading ? (
          <div>
            {Array.from({ length: 6 }).map((_, i) => (
              <PostCardSkeleton key={i} />
            ))}
          </div>
        ) : displayedPosts.length === 0 ? (
          <div className="text-center py-20 text-gray-400 bg-white rounded-2xl border border-gray-100 p-8">
            <Search className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-base font-semibold text-gray-700 mb-1">
              No publications found
            </p>
            <p className="text-sm text-gray-500 mb-4">
              {searchQuery
                ? `No stories or essays matched "${searchQuery}".`
                : "No posts in this category yet."}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="text-xs text-violet-600 font-semibold hover:underline"
              >
                Clear search filter
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            {displayedPosts.map((post) => (
              <PostCard
                key={post.id}
                post={{
                  ...post,
                  readingTimeMinutes: post.readingTimeMinutes ?? 4,
                }}
                showAuthor
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Page export with Suspense boundary ───────────────────────────────────────

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAFAF8] flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
        </div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
