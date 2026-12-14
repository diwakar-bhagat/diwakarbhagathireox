import { describe, it, expect } from "vitest";
import { findOpenWork } from "./openwork";

const issue = (repo: string, n: number, labels: string[] = ["bug"]) => ({
  title: `Issue ${n}`,
  html_url: `https://github.com/${repo}/issues/${n}`,
  repository_url: `https://api.github.com/repos/${repo}`,
  comments: 1,
  created_at: "2026-12-01T00:00:00Z",
  labels: labels.map((name) => ({ name })),
});
const env = (response: () => Response) => {
  const urls: string[] = [];
  return { urls, fetch: async (url: string) => (urls.push(url), response()), wait: async () => {} };
};
const now = new Date("2026-12-14T00:00:00Z");

describe("findOpenWork", () => {
  it("shares the list between projects and leaves out issues that are taken", async () => {
    const items = [
      issue("mastra-ai/mastra", 1),
      issue("mastra-ai/mastra", 2),
      issue("mastra-ai/mastra", 3),
      issue("trycua/cua", 4),
      issue("onecli/onecli", 5, ["bug", "has-pr"]),
      issue("fosrl/pangolin", 6, ["bug", "status: pending-close"]),
    ];
    const net = env(() => Response.json({ total_count: 6, items }));
    const result = await findOpenWork(net, now);
    expect(result.status === "ok" && result.issues.map((i) => i.title)).toEqual(["Issue 1", "Issue 2", "Issue 4"]);
    expect(result.status === "ok" && result.issues[0]).toMatchObject({ project: "Mastra", batch: "W25", repo: "mastra-ai/mastra" });
    const query = new URL(net.urls[0]).searchParams.get("q")!;
    expect(query).toContain("no:assignee");
    expect(query).toContain("-linked:pr");
    expect(query).toContain("created:>2026-06-14");
  });

  it("says when GitHub is limiting or down", async () => {
    const limited = env(() => new Response("{}", { status: 403, headers: { "x-ratelimit-remaining": "0" } }));
    expect((await findOpenWork(limited, now)).status).toBe("limited");
    expect((await findOpenWork(env(() => new Response("{}", { status: 500 })), now)).status).toBe("unavailable");
  });
});
