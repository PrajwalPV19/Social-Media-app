/**
 * QUILLORA - Core TypeScript type definitions
 */
import { Timestamp } from "firebase/firestore";

// ─── User / Profile ─────────────────────────────────────────────────────────

export type UserRole = "user" | "admin";

export interface UserProfile {
  uid: string;
  username: string;
  displayName: string;
  email: string;
  bio?: string;
  photoURL?: string | null;
  interests: string[];
  role: UserRole;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface UserStats {
  publicationCount: number;
  followerCount: number;
  followingCount: number;
  totalLikes: number;
}

// ─── Post / Publication ──────────────────────────────────────────────────────

export type PostType = "article" | "story" | "poem" | "review";
export type PostStatus = "draft" | "published" | "archived" | "hidden";

export type PostCategory =
  | "Fiction"
  | "Technology"
  | "Science"
  | "Education"
  | "Poetry"
  | "Personal Development"
  | "History"
  | "Book Reviews"
  | "Other";

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorPhotoURL?: string | null;
  title: string;
  subtitle?: string;
  content: string;
  excerpt: string;
  type: PostType;
  category: PostCategory;
  tags: string[];
  coverImageUrl?: string | null;
  status: PostStatus;
  likeCount: number;
  commentCount: number;
  readingTimeMinutes?: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  publishedAt?: Timestamp | null;
}

export interface PostSummary
  extends Omit<Post, "content" | "updatedAt" | "publishedAt"> {
  readingTimeMinutes?: number;
}

// ─── Comment ─────────────────────────────────────────────────────────────────

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorPhotoURL?: string | null;
  content: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ─── Bookmark ─────────────────────────────────────────────────────────────────

export interface Bookmark {
  postId: string;
  savedAt: Timestamp;
}

// ─── Reading List ─────────────────────────────────────────────────────────────

export type ReadingStatus = "want_to_read" | "reading" | "finished";

export interface ReadingListItem {
  id: string;
  bookId?: string;
  postId?: string;
  title: string;
  author: string;
  coverImageUrl?: string | null;
  status: ReadingStatus;
  addedAt: Timestamp;
}

// ─── Book ─────────────────────────────────────────────────────────────────────

export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  coverImageUrl?: string | null;
  categories: string[];
  publishedYear?: number;
  createdAt: Timestamp;
}

// ─── Notification ────────────────────────────────────────────────────────────

export type NotificationType = "like" | "comment" | "follow" | "reply";

export interface AppNotification {
  id: string;
  recipientId: string;
  actorId: string;
  actorName: string;
  actorPhotoURL?: string | null;
  type: NotificationType;
  postId?: string;
  postTitle?: string;
  read: boolean;
  createdAt: Timestamp;
}

// ─── Report ──────────────────────────────────────────────────────────────────

export type ReportReason =
  | "spam"
  | "harassment"
  | "misinformation"
  | "inappropriate"
  | "other";
export type ReportStatus = "pending" | "reviewed" | "resolved";

export interface Report {
  id: string;
  reporterId: string;
  targetType: "post" | "comment" | "user";
  targetId: string;
  reason: ReportReason;
  details?: string;
  status: ReportStatus;
  createdAt: Timestamp;
}

// ─── AI ───────────────────────────────────────────────────────────────────────

export type AIToolType =
  | "ideas"
  | "titles"
  | "rewrite"
  | "grammar"
  | "continue"
  | "summarize"
  | "feedback";

export interface AIResponse {
  task: string;
  results: string[];
  model: string;
}

// ─── Feed ─────────────────────────────────────────────────────────────────────

export type FeedFilter = "latest" | "following" | "trending";
