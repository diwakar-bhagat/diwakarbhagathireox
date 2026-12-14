import { describe, it, expect } from "vitest";
import { readGithub } from "./github";
import { readCodeforces } from "./codeforces";
import { readLeetcode } from "./leetcode";
import { readStackoverflow } from "./stackoverflow";

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers });

// Answers by matching part of the URL, so a test shows exactly which calls it expects.
function net(routes: Record<string, () => Response>) {
  const calls: { url: string; init?: RequestInit }[] = [];
  const fetch = async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    const key = Object.keys(routes).find((part) => url.includes(part));
    if (!key) throw new Error(`Unexpected request: ${url}`);
    return routes[key]();
  };
  return { fetch, calls, wait: async () => {} };
}

const pr = (n: number, association: string) => ({
  title: `Fix ${n}`,
  html_url: `https://github.com/acme/app/pull/${n}`,
  repository_url: "https://api.github.com/repos/acme/app",
  author_association: association,
  closed_at: "2026-11-02T10:00:00Z",
  pull_request: { merged_at: "2026-11-01T10:00:00Z" },
});
const repo = (name: string, over = {}) => ({
  name,
  html_url: `https://github.com/ada/${name}`,
  description: null,
  fork: false,
  archived: false,
  size: 10,
  stargazers_count: 0,
  language: "Go",
  pushed_at: "2026-12-01T00:00:00Z",
  ...over,
});

describe("readGithub", () => {
  it("counts a merged change as reviewed only when the author couldn't have merged it", async () => {
    const env = net({
      "/search/issues": () => json({ total_count: 3, items: [pr(1, "CONTRIBUTOR"), pr(2, "MEMBER"), pr(3, "NONE")] }),
      "/users/ada/repos": () => json([repo("kv"), repo("copied", { fork: true }), repo("empty", { size: 0 }), repo("ada")]),
      "/users/ada": () => json({ login: "ada", html_url: "https://github.com/ada", created_at: "2020-01-01T00:00:00Z" }),
    });
    const result = await readGithub("ada", env);
    expect(result.status).toBe("ok");
    expect(result.evidence.filter((e) => e.strength === "reviewed").map((e) => e.title)).toEqual(["Fix 1", "Fix 3"]);
    expect(result.evidence.filter((e) => e.strength === "published").map((e) => e.title)).toEqual(["kv"]);
    expect(result.evidence[0]).toMatchObject({
      detail: "Merged into acme/app by someone else",
      url: "https://github.com/acme/app/pull/1",
      date: "2026-11-01",
    });
    expect(result.facts).toContainEqual({ label: "Changes merged by other people", value: "2" });
  });

  it("sends the token only when there is one", async () => {
    const routes = { "/users/ada": () => json({ message: "Not Found" }, 404) };
    const without = net(routes);
    await readGithub("ada", without);
    expect(new Headers(without.calls[0].init?.headers).get("authorization")).toBeNull();
    const withToken = { ...net(routes), githubToken: "t" };
    await readGithub("ada", withToken);
    expect(new Headers(withToken.calls[0].init?.headers).get("authorization")).toBe("Bearer t");
  });

  it("carries on without a token GitHub refuses", async () => {
    const said: string[] = [];
    const env = {
      fetch: async (_url: string, init?: RequestInit) =>
        new Headers(init?.headers).has("authorization") ? json({}, 401) : json({}, 404),
      wait: async () => {},
      githubToken: "old",
      onError: (_source: string, error: unknown) => void said.push((error as Error).message),
    };
    expect((await readGithub("ada", env)).status).toBe("not_found");
    expect(said).toEqual(["GITHUB_TOKEN was refused. Continuing without it."]);
  });

  it("tells a missing profile from a used-up limit", async () => {
    const missing = await readGithub("ada", net({ "/users/ada": () => json({}, 404) }));
    expect(missing.status).toBe("not_found");
    const limited = await readGithub("ada", net({ "/users/ada": () => json({}, 403, { "x-ratelimit-remaining": "0" }) }));
    expect(limited.status).toBe("limited");
  });

  it("is unavailable when the answer has an unknown shape or the network fails", async () => {
    expect((await readGithub("ada", net({ "/users/ada": () => json({ nope: 1 }) }))).status).toBe("unavailable");
    const down = { fetch: async () => Promise.reject(new TypeError("fetch failed")), wait: async () => {} };
    expect((await readGithub("ada", down)).status).toBe("unavailable");
  });
});

describe("readCodeforces", () => {
  const solved = (contestId: number, index: string, rating: number | undefined, verdict = "OK") => ({
    id: contestId,
    creationTimeSeconds: 1796616241,
    verdict,
    problem: { contestId, index, name: `P${contestId}${index}`, rating, tags: [] },
  });

  it("counts each problem once and links the hardest accepted submission", async () => {
    const env = net({
      "user.info": () => json({ status: "OK", result: [{ handle: "ada", rating: 1500, maxRating: 1612, maxRank: "expert" }] }),
      "user.rating": () => json({ status: "OK", result: [{ contestId: 1 }, { contestId: 2 }] }),
      "user.status": () =>
        json({ status: "OK", result: [solved(10, "A", 800), solved(10, "A", 800), solved(11, "C", 1900), solved(12, "F", 3000, "WRONG_ANSWER")] }),
    });
    const result = await readCodeforces("ada", env);
    expect(result.facts).toEqual([
      { label: "Highest rating", value: "1612 (expert)" },
      { label: "Rated contests", value: "2" },
      { label: "Problems solved", value: "2" },
    ]);
    expect(result.evidence).toContainEqual({
      strength: "judged",
      source: "codeforces",
      title: "P11C",
      detail: "Accepted, rated 1900",
      url: "https://codeforces.com/contest/11/submission/11",
      date: "2026-12-07",
    });
  });

  it("works for someone who has never entered a contest", async () => {
    const env = net({
      "user.info": () => json({ status: "OK", result: [{ handle: "ada" }] }),
      "user.rating": () => json({ status: "OK", result: [] }),
      "user.status": () => json({ status: "OK", result: [] }),
    });
    const result = await readCodeforces("ada", env);
    expect(result).toMatchObject({ status: "ok", evidence: [], facts: [{ label: "Problems solved", value: "0" }] });
  });

  it("reads a missing handle and waits once when asked to slow down", async () => {
    const missing = net({ "user.info": () => json({ status: "FAILED", comment: "handles: User with handle x not found" }, 400) });
    expect((await readCodeforces("ada", missing)).status).toBe("not_found");
    const busy = net({ "user.info": () => json({ status: "FAILED", comment: "Call limit exceeded" }, 503) });
    expect((await readCodeforces("ada", busy)).status).toBe("limited");
    expect(busy.calls).toHaveLength(2);
  });
});

describe("readLeetcode", () => {
  it("reads solved counts and contest rating", async () => {
    const env = net({
      "leetcode.com/graphql": () =>
        json({
          data: {
            matchedUser: {
              username: "ada",
              submitStatsGlobal: {
                acSubmissionNum: [
                  { difficulty: "All", count: 12 },
                  { difficulty: "Easy", count: 5 },
                  { difficulty: "Medium", count: 6 },
                  { difficulty: "Hard", count: 1 },
                ],
              },
            },
            userContestRanking: { rating: 1701.6, attendedContestsCount: 4, topPercentage: 14.2 },
          },
        }),
    });
    const result = await readLeetcode("ada", env);
    expect(result.facts).toEqual([
      { label: "Problems solved", value: "12" },
      { label: "Medium and hard", value: "7" },
      { label: "Contest rating", value: "1702" },
    ]);
    expect(result.evidence.map((e) => e.title)).toEqual(["7 medium and hard problems accepted", "Contest rating 1702"]);
    expect(result.evidence.every((e) => e.strength === "judged" && e.url === "https://leetcode.com/u/ada/")).toBe(true);
  });

  it("is not found when LeetCode has no such user", async () => {
    const env = net({ graphql: () => json({ data: { matchedUser: null, userContestRanking: null } }) });
    expect((await readLeetcode("ada", env)).status).toBe("not_found");
  });
});

describe("readStackoverflow", () => {
  it("keeps only accepted answers as reviewed evidence", async () => {
    const env = net({
      "/answers": () =>
        json({
          items: [
            { answer_id: 7, title: "How do I close a file?", score: 31, is_accepted: true, creation_date: 1796616241 },
            { answer_id: 8, title: "Other", score: 90, is_accepted: false, creation_date: 1796616241 },
          ],
        }),
      "/users/42": () => json({ items: [{ user_id: 42, reputation: 5120, link: "https://stackoverflow.com/users/42/ada" }] }),
    });
    const result = await readStackoverflow("42", env);
    expect(result.facts).toEqual([{ label: "Reputation", value: "5,120" }]);
    expect(result.evidence).toEqual([
      {
        strength: "reviewed",
        source: "stackoverflow",
        title: "How do I close a file?",
        detail: "Answer accepted by the person who asked, 31 votes",
        url: "https://stackoverflow.com/a/7",
        date: "2026-12-07",
      },
    ]);
  });
});
