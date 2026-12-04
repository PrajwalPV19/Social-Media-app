/**
 * PostCard — editorial magazine-style post summary card.
 * Open layout (no card shadow), horizontal: text left, cover image right.
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Heart, MessageCircle, Bookmark, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import type { PostSummary } from "@/types";

interface PostCardProps {
  post: PostSummary;
  showAuthor?: boolean;
  initiallyBookmarked?: boolean;
}

const TYPE_LABEL: Record<string, string> = {
  article: "Article",
  story: "Story",
  poem: "Poem",
  review: "Review",
};

export default function PostCard({
  post,
  showAuthor = true,
  initiallyBookmarked = false,
}: PostCardProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [bookmarked, setBookmarked] = useState(initiallyBookmarked);
  const [bookmarkError, setBookmarkError] = useState("");
  const [bookmarkLoading, setBookmarkLoading] = useState(false);

  const publishedDate =
    post.createdAt?.toDate ? formatRelativeTime(post.createdAt.toDate()) : "";

  const readingTime = post.readingTimeMinutes ?? 1;

  async function handleBookmark(e: React.MouseEvent) {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }
    setBookmarkLoading(true);
    setBookmarkError("");
    try {
      const token = await user.getIdToken();
      const response = await fetch(`/api/users/${user.uid}/bookmarks`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ postId: post.id, saved: !bookmarked }),
      });
      const data = (await response.json()) as {
        saved?: boolean;
        error?: string;
      };
      if (!response.ok || typeof data.saved !== "boolean") {
        throw new Error(data.error ?? "Could not update bookmark.");
      }
      setBookmarked(data.saved);
    } catch (error) {
      console.error("Failed to update bookmark:", error);
      setBookmarkError(
        error instanceof Error ? error.message : "Could not update bookmark."
      );
    } finally {
      setBookmarkLoading(false);
    }
  }

  return (
    <article className="border-b border-gray-100 py-6 group">
      <div className="flex items-start gap-6">
        {/* ── Text Column ───────────────────────────────────── */}
        <div className="flex-1 min-w-0">
          {/* Category + Type badges */}
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-block bg-violet-100 text-violet-700 text-[11px] font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wide">
              {post.category}
            </span>
            <span className="inline-block bg-gray-100 text-gray-500 text-[11px] font-medium px-2 py-0.5 rounded-full uppercase tracking-wide">
              {TYPE_LABEL[post.type] ?? post.type}
            </span>
          </div>

          {/* Title */}
          <Link href={`/post/${post.id}`}>
            <h2 className="text-xl font-bold text-[#1a1a2e] font-serif leading-snug mb-1 group-hover:text-violet-700 transition-colors line-clamp-2">
              {post.title}
            </h2>
          </Link>

          {/* Excerpt */}
          {post.excerpt && (
            <p className="text-sm text-gray-600 leading-relaxed line-clamp-2 mb-3">
              {post.excerpt}
            </p>
          )}

          {/* Bottom meta row */}
          <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap">
            {showAuthor && (
              <Link
                href={`/profile/${post.authorUsername}`}
                className="flex items-center gap-1.5 hover:text-violet-600 transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                {post.authorPhotoURL ? (
                  <Image
                    src={post.authorPhotoURL}
                    alt={post.authorName}
                    width={20}
                    height={20}
                    unoptimized
                    className="rounded-full object-cover"
                  />
                ) : (
                  <span className="w-5 h-5 rounded-full bg-violet-200 flex items-center justify-center text-violet-700 text-[10px] font-bold uppercase">
                    {post.authorName.charAt(0)}
                  </span>
                )}
                <span className="text-gray-600 font-medium">
                  {post.authorName}
                </span>
              </Link>
            )}

            {publishedDate && (
              <span className="text-gray-400">{publishedDate}</span>
            )}

            <span className="flex items-center gap-1 text-gray-400">
              <Clock className="w-3 h-3" />
              {readingTime} min read
            </span>

            <span className="flex items-center gap-1 text-gray-400 ml-auto">
              <Heart className="w-3.5 h-3.5" />
              {post.likeCount}
            </span>
            <span className="flex items-center gap-1 text-gray-400">
              <MessageCircle className="w-3.5 h-3.5" />
              {post.commentCount}
            </span>

            <button
              onClick={handleBookmark}
              disabled={bookmarkLoading}
              aria-label={bookmarked ? "Remove bookmark" : "Bookmark"}
              title={bookmarkError || undefined}
              className={cn(
                "transition-colors disabled:opacity-50",
                bookmarked
                  ? "text-violet-600"
                  : "text-gray-400 hover:text-violet-600"
              )}
            >
              <Bookmark
                className="w-4 h-4"
                fill={bookmarked ? "currentColor" : "none"}
              />
            </button>
          </div>
        </div>

        {/* ── Cover Image ──────────────────────────────────── */}
        {post.coverImageUrl && (
          <Link href={`/post/${post.id}`} className="shrink-0">
            <div className="relative w-[120px] h-[80px] rounded-lg overflow-hidden">
              <Image
                src={post.coverImageUrl}
                alt={post.title}
                fill
                unoptimized
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="120px"
              />
            </div>
          </Link>
        )}
      </div>
    </article>
  );
}
