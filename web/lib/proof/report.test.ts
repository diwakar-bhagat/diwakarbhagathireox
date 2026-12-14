import { describe, it, expect } from "vitest";
import { findGaps } from "./gaps";
import { toMarkdown } from "./markdown";
import type { Evidence, ProofReport, SourceResult } from "./types";

const item = (strength: Evidence["strength"], source: Evidence["source"] = "github"): Evidence => ({
  strength, source, title: "T", detail: "D", url: "https://example.com/x",
});
const ok = (source: SourceResult["source"], evidence: Evidence[] = []): SourceResult => ({
  source, handle: "ada", url: "https://example.com", status: "ok", facts: [], evidence,
});
const ids = (sources: SourceResult[]) => findGaps(sources).map((g) => g.id);

describe("findGaps", () => {
  it("asks for outside review when nobody else has approved any work", () => {
    expect(ids([ok("github", [item("published")])])).toEqual(["outside-review", "judged"]);
  });

  it("asks for public code when there is none", () => {
    expect(ids([ok("github")])).toEqual(["public-code", "outside-review", "judged"]);
  });

  it("finds nothing missing when all three kinds are there", () => {
    expect(ids([ok("github", [item("published"), item("reviewed")]), ok("codeforces", [item("judged", "codeforces")])])).toEqual([]);
  });

  it("doesn't call something missing when its source couldn't be read", () => {
    expect(ids([{ ...ok("github"), status: "limited" }])).toEqual([]);
    expect(ids([ok("github", [item("published"), item("reviewed")]), { ...ok("leetcode"), status: "unavailable" }])).toEqual([]);
  });
});

describe("toMarkdown", () => {
  const report: ProofReport = {
    generatedAt: "2026-12-14T10:00:00.000Z",
    sources: [ok("github", [{ ...item("published"), title: "a [b](javascript:1) | c\nd" }]), { ...ok("leetcode"), status: "not_found" }],
    gaps: findGaps([ok("github", [item("published")])]),
  };

  it("links every line and says what couldn't be read", () => {
    const text = toMarkdown(report);
    expect(text).toContain("Read on 14 December 2026 from public profiles.");
    expect(text).toContain("hireox hasn't confirmed who owns these accounts.");
    expect(text).toContain("https://example.com/x");
    expect(text).toContain("LeetCode has no public profile called ada.");
    expect(text).toContain("Get one change merged");
  });

  it("escapes titles written by other people", () => {
    expect(toMarkdown(report)).toContain("[a \\[b\\](javascript:1) | c d](https://example.com/x)");
  });
});
