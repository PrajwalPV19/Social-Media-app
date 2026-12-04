/**
 * Unit tests for TypeScript type definitions.
 * Validates type structure at compile-time and runtime shape checks.
 */
import { describe, it, expect } from "vitest";
import type {
  UserProfile,
  Post,
  Comment,
  Bookmark,
  Book,
  AppNotification,
  Report,
  AIResponse,
  PostType,
  PostStatus,
  PostCategory,
  UserRole,
  NotificationType,
  ReportReason,
  ReportStatus,
  ReadingStatus,
  FeedFilter,
  AIToolType,
} from "@/types";

// ─── Type enumeration validation ─────────────────────────────────────────────

describe("PostType values", () => {
  it("supports article, story, poem, review", () => {
    const types: PostType[] = ["article", "story", "poem", "review"];
    expect(types).toHaveLength(4);
    types.forEach((t) => expect(typeof t).toBe("string"));
  });
});

describe("PostStatus values", () => {
  it("supports draft, published, archived, hidden", () => {
    const statuses: PostStatus[] = ["draft", "published", "archived", "hidden"];
    expect(statuses).toHaveLength(4);
  });
});

describe("PostCategory values", () => {
  it("supports all 9 categories", () => {
    const cats: PostCategory[] = [
      "Fiction",
      "Technology",
      "Science",
      "Education",
      "Poetry",
      "Personal Development",
      "History",
      "Book Reviews",
      "Other",
    ];
    expect(cats).toHaveLength(9);
  });
});

describe("UserRole values", () => {
  it("supports user and admin", () => {
    const roles: UserRole[] = ["user", "admin"];
    expect(roles).toHaveLength(2);
  });
});

describe("NotificationType values", () => {
  it("supports like, comment, follow, reply", () => {
    const types: NotificationType[] = ["like", "comment", "follow", "reply"];
    expect(types).toHaveLength(4);
  });
});

describe("ReportReason values", () => {
  it("supports all 5 reasons", () => {
    const reasons: ReportReason[] = [
      "spam",
      "harassment",
      "misinformation",
      "inappropriate",
      "other",
    ];
    expect(reasons).toHaveLength(5);
  });
});

describe("ReportStatus values", () => {
  it("supports pending, reviewed, resolved", () => {
    const statuses: ReportStatus[] = ["pending", "reviewed", "resolved"];
    expect(statuses).toHaveLength(3);
  });
});

describe("ReadingStatus values", () => {
  it("supports want_to_read, reading, finished", () => {
    const statuses: ReadingStatus[] = ["want_to_read", "reading", "finished"];
    expect(statuses).toHaveLength(3);
  });
});

describe("FeedFilter values", () => {
  it("supports latest, following, trending", () => {
    const filters: FeedFilter[] = ["latest", "following", "trending"];
    expect(filters).toHaveLength(3);
  });
});

describe("AIToolType values", () => {
  it("supports all 7 AI tools", () => {
    const tools: AIToolType[] = [
      "ideas",
      "titles",
      "rewrite",
      "grammar",
      "continue",
      "summarize",
      "feedback",
    ];
    expect(tools).toHaveLength(7);
  });
});

// ─── Object shape validation ─────────────────────────────────────────────────

describe("Object shape validation", () => {
  it("UserProfile has correct required fields", () => {
    const profile: Partial<UserProfile> = {
      uid: "test-uid",
      username: "testuser",
      displayName: "Test User",
      email: "test@example.com",
      role: "user",
      interests: ["Fiction"],
    };
    expect(profile.uid).toBeTruthy();
    expect(profile.username).toBeTruthy();
    expect(profile.role).toBe("user");
    expect(profile.interests).toHaveLength(1);
  });

  it("AIResponse has task, results, model", () => {
    const response: AIResponse = {
      task: "ideas",
      results: ["Idea 1", "Idea 2"],
      model: "gemini-2.5-flash",
    };
    expect(response.task).toBe("ideas");
    expect(response.results).toHaveLength(2);
    expect(response.model).toContain("gemini");
  });

  it("Post has all required fields", () => {
    const requiredFields: (keyof Post)[] = [
      "id",
      "authorId",
      "authorName",
      "authorUsername",
      "title",
      "content",
      "excerpt",
      "type",
      "category",
      "tags",
      "status",
      "likeCount",
      "commentCount",
      "createdAt",
      "updatedAt",
    ];
    // This is a compile-time check — if any field is wrong, TS will catch it
    expect(requiredFields).toHaveLength(15);
  });
});

