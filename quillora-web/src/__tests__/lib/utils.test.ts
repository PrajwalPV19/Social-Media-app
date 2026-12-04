/**
 * Unit tests for utility functions.
 * Tests: cn, formatDate, formatRelativeTime, estimateReadingTime,
 *        truncateText, generateExcerpt, slugify, constants
 */
import { describe, it, expect } from "vitest";
import {
  cn,
  formatDate,
  formatRelativeTime,
  estimateReadingTime,
  truncateText,
  generateExcerpt,
  slugify,
  POST_CATEGORIES,
  POST_TYPES,
} from "@/lib/utils";

// ─── cn (classname merge) ───────────────────────────────────────────────────

describe("cn (classname merge)", () => {
  it("merges plain classes", () => {
    expect(cn("px-4", "py-2")).toBe("px-4 py-2");
  });

  it("handles conditional classes", () => {
    expect(cn("base", false && "hidden", "visible")).toBe("base visible");
  });

  it("resolves Tailwind conflicts (last wins)", () => {
    const result = cn("px-4", "px-8");
    expect(result).toBe("px-8");
  });

  it("handles undefined and null values", () => {
    expect(cn("a", undefined, null, "b")).toBe("a b");
  });

  it("handles empty string", () => {
    expect(cn("", "a")).toBe("a");
  });
});

// ─── formatDate ──────────────────────────────────────────────────────────────

describe("formatDate", () => {
  it("formats a Date object correctly", () => {
    const result = formatDate(new Date("2024-06-15"));
    expect(result).toContain("2024");
    expect(result).toContain("June");
  });

  it("formats a timestamp number", () => {
    const result = formatDate(1700000000000);
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });
});

// ─── formatRelativeTime ──────────────────────────────────────────────────────

describe("formatRelativeTime", () => {
  it('returns "just now" for very recent time', () => {
    expect(formatRelativeTime(Date.now())).toBe("just now");
  });

  it("returns minutes ago for recent time", () => {
    const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
    expect(formatRelativeTime(fiveMinutesAgo)).toBe("5m ago");
  });

  it("returns hours ago", () => {
    const threeHoursAgo = Date.now() - 3 * 60 * 60 * 1000;
    expect(formatRelativeTime(threeHoursAgo)).toBe("3h ago");
  });

  it("returns days ago", () => {
    const twoDaysAgo = Date.now() - 2 * 24 * 60 * 60 * 1000;
    expect(formatRelativeTime(twoDaysAgo)).toBe("2d ago");
  });

  it("returns full date for more than 7 days", () => {
    const twoWeeksAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;
    const result = formatRelativeTime(twoWeeksAgo);
    expect(result).not.toContain("ago");
  });
});

// ─── estimateReadingTime ─────────────────────────────────────────────────────

describe("estimateReadingTime", () => {
  it("returns 1 minute for very short text", () => {
    expect(estimateReadingTime("Hello world")).toBe(1);
  });

  it("returns correct time for average article (~200 wpm)", () => {
    const words = Array(400).fill("word").join(" ");
    expect(estimateReadingTime(words)).toBe(2);
  });

  it("handles empty string", () => {
    expect(estimateReadingTime("")).toBe(1);
  });

  it("handles long text", () => {
    const words = Array(2000).fill("word").join(" ");
    expect(estimateReadingTime(words)).toBe(10);
  });
});

// ─── truncateText ────────────────────────────────────────────────────────────

describe("truncateText", () => {
  it("returns text unchanged if under max length", () => {
    expect(truncateText("hello", 10)).toBe("hello");
  });

  it("truncates and adds ellipsis", () => {
    const result = truncateText("this is a longer text", 10);
    expect(result.endsWith("…")).toBe(true);
    expect(result.length).toBeLessThanOrEqual(11); // 10 + ellipsis
  });

  it("handles exact-length text", () => {
    expect(truncateText("exact", 5)).toBe("exact");
  });
});

// ─── generateExcerpt ─────────────────────────────────────────────────────────

describe("generateExcerpt", () => {
  it("strips markdown headings", () => {
    expect(generateExcerpt("## Hello World")).toBe("Hello World");
  });

  it("strips bold markdown", () => {
    expect(generateExcerpt("**bold text**")).toBe("bold text");
  });

  it("strips italic markdown", () => {
    expect(generateExcerpt("*italic text*")).toBe("italic text");
  });

  it("strips markdown links", () => {
    expect(generateExcerpt("[click here](http://example.com)")).toBe("click here");
  });

  it("truncates to default 200 chars", () => {
    const longText = Array(50).fill("word word word word ").join("");
    const result = generateExcerpt(longText);
    expect(result.length).toBeLessThanOrEqual(201);
  });

  it("truncates to custom length", () => {
    const result = generateExcerpt("A longer piece of text", 10);
    expect(result.length).toBeLessThanOrEqual(11);
  });

  it("collapses newlines into spaces", () => {
    expect(generateExcerpt("line one\n\nline two")).toBe("line one line two");
  });
});

// ─── slugify ──────────────────────────────────────────────────────────────────

describe("slugify", () => {
  it("converts to lowercase", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  it("replaces special characters with hyphens", () => {
    expect(slugify("Hello, World!")).toBe("hello-world");
  });

  it("strips leading/trailing hyphens", () => {
    expect(slugify("--hello--")).toBe("hello");
  });

  it("handles multiple consecutive special chars", () => {
    expect(slugify("hello   world")).toBe("hello-world");
  });

  it("handles empty string", () => {
    expect(slugify("")).toBe("");
  });
});

// ─── Constants ───────────────────────────────────────────────────────────────

describe("Constants", () => {
  it("has 9 post categories", () => {
    expect(POST_CATEGORIES).toHaveLength(9);
    expect(POST_CATEGORIES).toContain("Fiction");
    expect(POST_CATEGORIES).toContain("Technology");
    expect(POST_CATEGORIES).toContain("Poetry");
    expect(POST_CATEGORIES).toContain("Book Reviews");
  });

  it("has 4 post types", () => {
    expect(POST_TYPES).toHaveLength(4);
    expect(POST_TYPES).toContain("article");
    expect(POST_TYPES).toContain("story");
    expect(POST_TYPES).toContain("poem");
    expect(POST_TYPES).toContain("review");
  });
});

