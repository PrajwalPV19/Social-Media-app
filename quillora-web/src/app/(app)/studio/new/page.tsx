/**
 * /studio/new — Create a new publication page.
 * Full-height two-column writing environment with AI assistant.
 */
"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Sparkles,
  Save,
  Send,
  Loader2,
  X,
  Tag,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import AIAssistantPanel from "@/components/studio/AIAssistantPanel";
import { cn, POST_CATEGORIES } from "@/lib/utils";
import { PostCategory, PostType } from "@/types";

// ─── Constants ────────────────────────────────────────────────────────────────

const POST_TYPES: { value: PostType; label: string }[] = [
  { value: "article", label: "Article" },
  { value: "story", label: "Story" },
  { value: "poem", label: "Poem" },
  { value: "review", label: "Review" },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function NewPostPage() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();

  // Form state
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [type, setType] = useState<PostType>("article");
  const [category, setCategory] = useState<PostCategory>("Fiction");
  const [tagsInput, setTagsInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [content, setContent] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [editingPostId] = useState<string | null>(() =>
    typeof window === "undefined"
      ? null
      : new URLSearchParams(window.location.search).get("edit")
  );
  const [draftLoaded, setDraftLoaded] = useState(false);

  // UI state
  const [showAI, setShowAI] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Auth guard ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user || !editingPostId) return;
    async function loadDraft() {
      try {
        const token = await user!.getIdToken();
        const response = await fetch(`/api/posts/${editingPostId}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        const data = (await response.json()) as {
          error?: string;
          title?: string;
          subtitle?: string;
          content?: string;
          type?: PostType;
          category?: PostCategory;
          tags?: string[];
          coverImageUrl?: string | null;
        };
        if (!response.ok) throw new Error(data.error ?? "Could not load this draft.");
        setTitle(data.title ?? "");
        setSubtitle(data.subtitle ?? "");
        setContent(data.content ?? "");
        setType(data.type ?? "article");
        setCategory(data.category ?? "Fiction");
        setTags(data.tags ?? []);
        setCoverImageUrl(data.coverImageUrl ?? "");
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "Could not load this draft.");
      } finally {
        setDraftLoaded(true);
      }
    }
    void loadDraft();
  }, [user, editingPostId]);

  // ── Tag helpers ───────────────────────────────────────────────────────────
  const addTag = useCallback(() => {
    const raw = tagsInput
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
    const newTags = [...new Set([...tags, ...raw])].slice(0, 10);
    setTags(newTags);
    setTagsInput("");
  }, [tags, tagsInput]);

  const removeTag = (tag: string) => setTags((prev) => prev.filter((t) => t !== tag));

  const handleTagsKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    }
  };

  // ── Save / Publish ────────────────────────────────────────────────────────
  const handleSubmit = async (status: "draft" | "published") => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (!title.trim()) {
      setError("Please add a title before saving.");
      return;
    }
    if (!content.trim()) {
      setError("Content cannot be empty.");
      return;
    }

    setError(null);
    if (status === "draft") setSaving(true);
    else setPublishing(true);

    try {
      const token = await user.getIdToken();
      const authorName =
        profile?.displayName ||
        user.displayName ||
        user.email?.split("@")[0] ||
        "QUILLORA Writer";
      const authorUsername =
        profile?.username ||
        user.email?.split("@")[0] ||
        `writer_${user.uid.slice(0, 5)}`;
      const authorPhotoURL = profile?.photoURL || user.photoURL || null;

      const res = await fetch(
        editingPostId ? `/api/posts/${editingPostId}` : "/api/posts",
        {
          method: editingPostId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: title.trim(),
            subtitle: subtitle.trim() || undefined,
            content: content.trim(),
            type,
            category,
            tags,
            coverImageUrl: coverImageUrl.trim() || undefined,
            status,
            authorName,
            authorUsername,
            authorPhotoURL,
          }),
        }
      );

      const responseData = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(responseData.error || "Failed to save post.");
      }

      const id = editingPostId ?? responseData.id;

      if (status === "published") {
        router.push(id ? `/post/${id}` : "/home");
      } else {
        router.push("/studio");
      }
    } catch (err) {
      console.error("Publishing error:", err);
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
      setPublishing(false);
    }
  };

  // ── AI insert ─────────────────────────────────────────────────────────────
  const handleAIInsert = (text: string) => {
    setContent((prev) => (prev ? `${prev}\n\n${text}` : text));
  };

  // ── Loading / unauthenticated ─────────────────────────────────────────────
  if (authLoading || !user || (editingPostId && !draftLoaded)) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] flex flex-col">
      {/* ── Top action bar ── */}
      <header className="sticky top-16 z-40 bg-white/90 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link
            href="/studio"
            className="p-2 rounded-lg text-gray-500 hover:text-[#1a1a2e] hover:bg-gray-100 transition-colors"
            aria-label="Back to Studio"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <span className="text-sm font-medium text-gray-500 hidden sm:block">
            {editingPostId ? "Edit Publication" : "New Post"}
          </span>

          <div className="flex-1" />

          {error && (
            <p className="text-xs text-red-500 max-w-xs truncate hidden md:block">{error}</p>
          )}

          <button
            onClick={() => setShowAI((v) => !v)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border",
              showAI
                ? "bg-violet-600 text-white border-violet-600"
                : "text-violet-600 border-violet-200 hover:bg-violet-50"
            )}
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI Assistant
          </button>

          <button
            onClick={() => handleSubmit("draft")}
            disabled={saving || publishing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 transition-colors"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save Draft
          </button>

          <button
            onClick={() => handleSubmit("published")}
            disabled={saving || publishing}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-50 transition-colors shadow-sm"
          >
            {publishing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Publish
          </button>
        </div>
      </header>

      {/* ── Error banner (mobile) ── */}
      {error && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2 md:hidden">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* ── Main content ── */}
      <main
        className={cn(
          "flex-1 max-w-6xl mx-auto w-full px-4 py-8 transition-all duration-300",
          showAI ? "pr-4 mr-80" : ""
        )}
      >
        <div className="max-w-3xl mx-auto space-y-6">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center justify-between">
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="text-red-500 hover:text-red-700 font-bold ml-4"
              >
                ✕
              </button>
            </div>
          )}

          {/* Title */}
          <div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Your story begins here..."
              className="w-full text-3xl font-bold text-[#1a1a2e] bg-transparent border-none outline-none placeholder-gray-300 leading-tight"
              style={{ fontFamily: "var(--font-heading)" }}
            />
          </div>

          {/* Subtitle */}
          <div>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Add a subtitle (optional)..."
              className="w-full text-lg text-gray-500 bg-transparent border-none outline-none placeholder-gray-300"
            />
          </div>

          <div className="border-t border-gray-100" />

          {/* Type selector (tab-style) */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Type
            </label>
            <div className="flex gap-2 flex-wrap">
              {POST_TYPES.map((pt) => (
                <button
                  key={pt.value}
                  type="button"
                  onClick={() => setType(pt.value)}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-sm font-medium border transition-colors",
                    type === pt.value
                      ? "bg-violet-600 text-white border-violet-600"
                      : "text-gray-600 border-gray-200 hover:border-violet-300 hover:text-violet-600"
                  )}
                >
                  {pt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PostCategory)}
              className="w-full sm:w-72 px-3 py-2 border border-gray-200 rounded-lg bg-white text-sm text-[#1a1a2e] focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
            >
              {POST_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Tags{" "}
              <span className="normal-case font-normal text-gray-400">
                (comma-separated, up to 10)
              </span>
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-700 text-xs font-medium"
                >
                  <Tag className="h-2.5 w-2.5" />
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="ml-0.5 text-violet-400 hover:text-violet-700 transition-colors"
                    aria-label={`Remove ${tag}`}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                onKeyDown={handleTagsKeyDown}
                onBlur={addTag}
                placeholder="fiction, fantasy, mystery..."
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent placeholder-gray-400"
              />
              <button
                type="button"
                onClick={addTag}
                className="px-3 py-2 rounded-lg bg-gray-100 text-gray-600 text-sm hover:bg-gray-200 transition-colors"
              >
                Add
              </button>
            </div>
          </div>

          {/* Cover image URL */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Cover Image URL{" "}
              <span className="normal-case font-normal text-gray-400">(optional)</span>
            </label>
            <input
              type="url"
              value={coverImageUrl}
              onChange={(e) => setCoverImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent placeholder-gray-400"
            />
          </div>

          <div className="border-t border-gray-100" />

          {/* Content */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Content
              </label>
              <span className="text-xs text-gray-400">
                {content.length.toLocaleString()} characters
              </span>
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Start writing your masterpiece..."
              rows={20}
              className="w-full px-4 py-4 border border-gray-200 rounded-xl bg-white text-base text-[#1a1a2e] leading-relaxed font-mono resize-y focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent placeholder-gray-300 min-h-[400px]"
            />
          </div>
        </div>
      </main>

      {/* ── AI Assistant Panel ── */}
      {showAI && (
        <AIAssistantPanel
          content={content}
          onInsert={handleAIInsert}
          onClose={() => setShowAI(false)}
        />
      )}
    </div>
  );
}
