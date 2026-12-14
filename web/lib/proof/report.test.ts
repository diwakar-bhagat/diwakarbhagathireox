import { describe, it, expect } from "vitest";
import { findGaps } from "./gaps";
import { toMarkdown } from "./markdown";
import { rereadReport, unreadSources } from "./report";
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

describe("rereadReport", () => {
  const user = { login: "ada", html_url: "https://github.com/ada", created_at: "2020-01-01T00:00:00Z" };
  const repo = { name: "kv", html_url: "https://github.com/ada/kv", description: null, fork: false, archived: false, size: 1, stargazers_count: 0, language: "Go", pushed_at: null };
  const answer = (body: unknown) => new Response(JSON.stringify(body));
  const env = {
    wait: async () => {},
    fetch: async (url: string) =>
      answer(url.includes("/search/") ? { total_count: 0, items: [] } : url.includes("/repos") ? [repo] : user),
  };
  const judged = ok("codeforces", [item("judged", "codeforces")]);
  const report = (status: SourceResult["status"], source: SourceResult["source"] = "github"): ProofReport => ({
    generatedAt: "2026-12-15T10:00:00.000Z", sources: [judged, { ...ok(source), status }], gaps: [],
  });

  it("fills in what the server was refused, keeps the rest, and works out the gaps again", async () => {
    const read = await rereadReport(report("limited"), env);
    expect(read.sources[0]).toBe(judged);
    expect(read.sources[1]).toMatchObject({ status: "ok", evidence: [{ title: "kv" }] });
    expect(read.gaps.map((g) => g.id)).toEqual(["outside-review"]);
  });

  it("keeps the first answer when the second try fails too", async () => {
    const failing = { ...env, fetch: async () => { throw new TypeError("offline"); } };
    expect((await rereadReport(report("limited"), failing)).sources[1].status).toBe("limited");
  });

  it("leaves alone what was read, what doesn't exist, and what browsers may not read", () => {
    expect(unreadSources(report("ok"))).toEqual([]);
    expect(unreadSources(report("not_found"))).toEqual([]);
    expect(unreadSources(report("limited", "leetcode"))).toEqual([]);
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
