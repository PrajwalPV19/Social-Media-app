"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock3,
  Flag,
  Heart,
  Loader2,
  MessageCircle,
  Send,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { estimateReadingTime, formatRelativeTime } from "@/lib/utils";
import type { Post } from "@/types";
import type { User } from "firebase/auth";

interface SerializedTimestamp {
  seconds?: number;
  _seconds?: number;
}

interface PostComment {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorPhotoURL?: string | null;
  content: string;
  createdAt?: SerializedTimestamp | null;
}

interface PostContent {
  post: Post;
  comments: PostComment[];
  liked: boolean;
}

async function fetchPostContent(
  postId: string,
  user: User | null
): Promise<PostContent> {
  const postResponse = await fetch(`/api/posts/${postId}`, { cache: "no-store" });
  if (postResponse.status === 404) {
    throw new Error("This publication could not be found.");
  }
  if (!postResponse.ok) {
    throw new Error("We couldn’t load this publication. Check your Firebase setup and try again.");
  }
  const post = (await postResponse.json()) as Post;

  const headers = user
    ? { Authorization: `Bearer ${await user.getIdToken()}` }
    : undefined;
  const [commentResponse, likeResponse] = await Promise.all([
    fetch(`/api/posts/${postId}/comments`, { headers, cache: "no-store" }),
    user
      ? fetch(`/api/posts/${postId}/like`, { headers, cache: "no-store" })
      : Promise.resolve(null),
  ]);
  if (!commentResponse.ok) throw new Error("Comments could not be loaded.");
  const commentData = (await commentResponse.json()) as {
    comments: PostComment[];
  };
  let liked = false;
  if (likeResponse?.ok) {
    const likeData = (await likeResponse.json()) as { liked: boolean };
    liked = likeData.liked;
  }
  return { post, comments: commentData.comments, liked };
}

function timestampToDate(value: unknown): Date | null {
  if (!value || typeof value !== "object") return null;
  const timestamp = value as SerializedTimestamp;
  const seconds = timestamp.seconds ?? timestamp._seconds;
  return typeof seconds === "number" ? new Date(seconds * 1000) : null;
}

function PostContent() {
  const { postId } = useParams<{ postId: string }>();
  const { user, profile } = useAuth();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [liked, setLiked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reportReason, setReportReason] = useState("spam");
  const [reportDetails, setReportDetails] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loadedPostId, setLoadedPostId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchPostContent(postId, user)
      .then((content) => {
        if (!active) return;
        setPost(content.post);
        setComments(content.comments);
        setLiked(content.liked);
        setError("");
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setError(reason instanceof Error ? reason.message : "Something went wrong.");
      })
      .finally(() => {
        if (active) setLoadedPostId(postId);
      });
    return () => {
      active = false;
    };
  }, [postId, user]);

  async function handleLike() {
    if (!user) {
      router.push("/login");
      return;
    }
    if (!post) return;
    setSubmitting(true);
    try {
      const token = await user.getIdToken();
      const response = await fetch(`/api/posts/${post.id}/like`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await response.json()) as { liked?: boolean; error?: string };
      if (!response.ok || typeof data.liked !== "boolean") {
        throw new Error(data.error ?? "Could not update your like.");
      }
      setLiked(data.liked);
      setPost((current) =>
        current
          ? { ...current, likeCount: current.likeCount + (data.liked ? 1 : -1) }
          : current
      );
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Could not update your like.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !profile || !post || !commentText.trim()) return;
    setSubmitting(true);
    setMessage("");
    try {
      const token = await user.getIdToken();
      const response = await fetch(`/api/posts/${post.id}/comments`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: commentText.trim(),
          authorName: profile.displayName,
          authorUsername: profile.username,
          authorPhotoURL: profile.photoURL ?? null,
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not add comment.");
      setCommentText("");
      const commentResponse = await fetch(`/api/posts/${post.id}/comments`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!commentResponse.ok) throw new Error("Comment was added, but the conversation could not refresh.");
      const commentData = (await commentResponse.json()) as {
        comments: PostComment[];
      };
      setComments(commentData.comments);
      setPost((current) =>
        current ? { ...current, commentCount: commentData.comments.length } : current
      );
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Could not add comment.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !post) return;
    setSubmitting(true);
    setMessage("");
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          targetType: "post",
          targetId: post.id,
          reason: reportReason,
          details: reportDetails.trim() || undefined,
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not submit report.");
      setReporting(false);
      setReportDetails("");
      setMessage("Thanks. Your report has been sent to the moderation team.");
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Could not submit report.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loadedPostId !== postId) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-violet-600" />
      </main>
    );
  }

  if (!post || error) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="text-sm text-red-600">{error || "Publication not found."}</p>
        <Link href="/explore" className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-violet-700">
          <ArrowLeft className="h-4 w-4" /> Back to Explore
        </Link>
      </main>
    );
  }

  const publishedAt = timestampToDate(post.publishedAt ?? post.createdAt);
  const readingTime =
    post.readingTimeMinutes ?? estimateReadingTime(post.content);

  return (
    <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-16">
      <Link
        href="/explore"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-violet-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Explore
      </Link>

      <article className="mt-8">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide">
          <span className="rounded-full bg-violet-100 px-3 py-1 text-violet-700">
            {post.category}
          </span>
          <span className="rounded-full bg-gray-100 px-3 py-1 text-gray-600">
            {post.type}
          </span>
        </div>
        <h1 className="mt-5 text-4xl font-semibold leading-tight text-[#1a1a2e] sm:text-6xl">
          {post.title}
        </h1>
        {post.subtitle && (
          <p className="mt-4 text-xl leading-8 text-gray-500">{post.subtitle}</p>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-4 border-b border-gray-100 pb-7">
          <Link
            href={`/profile/${post.authorUsername}`}
            className="flex items-center gap-3"
          >
            {post.authorPhotoURL ? (
              <Image
                src={post.authorPhotoURL}
                alt=""
                width={40}
                height={40}
                unoptimized
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 font-semibold text-violet-700">
                {post.authorName.charAt(0).toUpperCase()}
              </span>
            )}
            <span>
              <span className="block text-sm font-semibold text-[#1a1a2e]">
                {post.authorName}
              </span>
              <span className="text-xs text-gray-500">@{post.authorUsername}</span>
            </span>
          </Link>
          <span className="text-sm text-gray-400">
            {publishedAt ? formatRelativeTime(publishedAt) : ""}
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm text-gray-400">
            <Clock3 className="h-4 w-4" /> {readingTime} min read
          </span>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={handleLike}
              disabled={submitting}
              aria-pressed={liked}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium ${
                liked
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-gray-200 text-gray-600 hover:border-rose-200 hover:text-rose-700"
              }`}
            >
              <Heart className="h-4 w-4" fill={liked ? "currentColor" : "none"} />
              {post.likeCount}
            </button>
            {user && (
              <button
                type="button"
                onClick={() => setReporting((value) => !value)}
                className="rounded-full border border-gray-200 p-2 text-gray-400 hover:text-red-600"
                aria-label="Report publication"
              >
                <Flag className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {post.coverImageUrl && (
          <div className="relative mt-8 aspect-[16/8] overflow-hidden rounded-2xl bg-gray-100">
            <Image
              src={post.coverImageUrl}
              alt={post.title}
              fill
              priority
              unoptimized
              className="object-cover"
              sizes="(max-width: 900px) 100vw, 900px"
            />
          </div>
        )}

        <div className="prose prose-lg mt-10 max-w-none whitespace-pre-wrap text-[17px] leading-8 text-gray-800">
          {post.content}
        </div>

        {post.tags?.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </article>

      {reporting && (
        <form
          onSubmit={handleReport}
          className="mt-10 space-y-4 rounded-2xl border border-red-100 bg-white p-5"
        >
          <h2 className="font-semibold text-[#1a1a2e]">Report this publication</h2>
          <select
            value={reportReason}
            onChange={(event) => setReportReason(event.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
          >
            <option value="spam">Spam</option>
            <option value="harassment">Harassment</option>
            <option value="misinformation">Misinformation</option>
            <option value="inappropriate">Inappropriate content</option>
            <option value="other">Other</option>
          </select>
          <textarea
            value={reportDetails}
            onChange={(event) => setReportDetails(event.target.value)}
            maxLength={500}
            rows={3}
            placeholder="Add context for the moderation team (optional)"
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <button disabled={submitting} className="rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
              Submit report
            </button>
            <button type="button" onClick={() => setReporting(false)} className="rounded-full px-4 py-2 text-sm text-gray-600">
              Cancel
            </button>
          </div>
        </form>
      )}

      <section className="mt-14 border-t border-gray-100 pt-9">
        <div className="mb-6 flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-violet-600" />
          <h2 className="text-2xl font-semibold text-[#1a1a2e]">
            Conversation <span className="text-base font-normal text-gray-400">({comments.length})</span>
          </h2>
        </div>
        {message && (
          <p role="status" className="mb-4 rounded-lg bg-violet-50 px-4 py-3 text-sm text-violet-800">
            {message}
          </p>
        )}
        {user && profile ? (
          <form onSubmit={handleComment} className="mb-8 flex items-start gap-3">
            <textarea
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              maxLength={2000}
              rows={3}
              placeholder="Share a thoughtful response…"
              className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100"
            />
            <button
              type="submit"
              disabled={submitting || !commentText.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-3 text-sm font-medium text-white hover:bg-violet-800 disabled:opacity-50"
            >
              <Send className="h-4 w-4" /> Send
            </button>
          </form>
        ) : (
          <p className="mb-8 text-sm text-gray-500">
            <Link href="/login" className="font-medium text-violet-700 hover:underline">
              Sign in
            </Link>{" "}
            to join the conversation.
          </p>
        )}
        <div className="space-y-6">
          {comments.map((comment) => {
            const date = timestampToDate(comment.createdAt);
            return (
              <article key={comment.id} className="flex gap-3">
                <Link
                  href={`/profile/${comment.authorUsername}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-violet-100 text-sm font-semibold text-violet-700"
                >
                  {comment.authorPhotoURL ? (
                    <Image src={comment.authorPhotoURL} alt="" width={36} height={36} unoptimized className="h-full w-full object-cover" />
                  ) : (
                    comment.authorName.charAt(0).toUpperCase()
                  )}
                </Link>
                <div className="min-w-0 flex-1 rounded-xl bg-white p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/profile/${comment.authorUsername}`} className="text-sm font-semibold text-[#1a1a2e] hover:text-violet-700">
                      {comment.authorName}
                    </Link>
                    <span className="text-xs text-gray-400">
                      {date ? formatRelativeTime(date) : ""}
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                    {comment.content}
                  </p>
                </div>
              </article>
            );
          })}
          {comments.length === 0 && (
            <p className="py-5 text-sm text-gray-400">
              No responses yet. Be the first to share a thought.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}

export default function PostPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[70vh] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-violet-600" />
        </main>
      }
    >
      <PostContent />
    </Suspense>
  );
}
