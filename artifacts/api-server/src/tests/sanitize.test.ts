import { describe, it, expect } from "vitest";
import {
  sanitizeChatInput,
  stripControlChars,
  ValidationError,
} from "../lib/sanitize.js";

describe("stripControlChars", () => {
  it("preserves normal text", () => {
    expect(stripControlChars("Hello world!")).toBe("Hello world!");
  });

  it("preserves newline and tab", () => {
    expect(stripControlChars("line1\nline2\ttab")).toBe("line1\nline2\ttab");
  });

  it("removes control characters", () => {
    const withCtrl = "hello\x00world\x07foo\x1Fbar";
    expect(stripControlChars(withCtrl)).toBe("helloworldfoobar");
  });
});

describe("sanitizeChatInput", () => {
  it("accepts a valid message", () => {
    const result = sanitizeChatInput("Where is Gate A?", "en", []);
    expect(result.message).toBe("Where is Gate A?");
    expect(result.language).toBe("en");
    expect(result.history).toEqual([]);
  });

  it("trims leading/trailing whitespace", () => {
    const result = sanitizeChatInput("  hello  ", "es", undefined);
    expect(result.message).toBe("hello");
  });

  it("throws on empty message", () => {
    expect(() => sanitizeChatInput("", "en", [])).toThrow(ValidationError);
  });

  it("throws on whitespace-only message", () => {
    expect(() => sanitizeChatInput("   ", "en", [])).toThrow(ValidationError);
  });

  it("throws when message exceeds 500 chars", () => {
    const long = "a".repeat(501);
    expect(() => sanitizeChatInput(long, "en", [])).toThrow(ValidationError);
  });

  it("throws on invalid language", () => {
    expect(() => sanitizeChatInput("hi", "xx", [])).toThrow(ValidationError);
  });

  it("accepts all 8 supported languages", () => {
    const langs = ["en", "es", "pt", "fr", "ar", "hi", "te", "zh"];
    for (const lang of langs) {
      expect(() => sanitizeChatInput("hello", lang, [])).not.toThrow();
    }
  });

  it("throws when history is not an array", () => {
    expect(() => sanitizeChatInput("hi", "en", "bad" as unknown as [])).toThrow(ValidationError);
  });

  it("throws on invalid history role", () => {
    expect(() =>
      sanitizeChatInput("hi", "en", [{ role: "system", content: "x" }]),
    ).toThrow(ValidationError);
  });

  it("truncates history to last 6 turns", () => {
    const history = Array.from({ length: 10 }, (_, i) => ({
      role: "user" as const,
      content: `msg ${i}`,
    }));
    const result = sanitizeChatInput("hi", "en", history);
    expect(result.history).toHaveLength(6);
    expect(result.history[0]!.content).toBe("msg 4");
  });

  it("strips control chars from history content", () => {
    const history = [{ role: "user" as const, content: "hello\x00world" }];
    const result = sanitizeChatInput("hi", "en", history);
    expect(result.history[0]!.content).toBe("helloworld");
  });
});
