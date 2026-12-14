import { z } from "zod";
import { YC_PROJECTS } from "./projects";
import { SourceStop, getGithub } from "./read";
import type { ProofEnv } from "./types";

export type OpenIssue = { project: string; batch: string; repo: string; title: string; url: string; opened: string; comments: number };
export type OpenWork = { status: "ok"; issues: OpenIssue[] } | { status: "limited" } | { status: "unavailable" };

const MONTHS = 6;
const PER_PROJECT = 2;
const TAKEN = /has-pr|in progress|pending-close|invalid|duplicate|wontfix/i;

const schema = z.object({
  items: z.array(
    z.object({
      title: z.string(),
      html_url: z.string(),
      repository_url: z.string(),
      comments: z.number(),
      created_at: z.string(),
      labels: z.array(z.object({ name: z.string() })),
    }),
  ),
});

export async function findOpenWork(env: ProofEnv, now = new Date()): Promise<OpenWork> {
  const since = new Date(now);
  since.setUTCMonth(since.getUTCMonth() - MONTHS);
  const query = [
    "is:issue is:open no:assignee -linked:pr",
    'label:bug,"good first issue","help wanted"',
    `created:>${since.toISOString().slice(0, 10)}`,
    ...YC_PROJECTS.map((p) => `repo:${p.repo}`),
  ].join(" ");
  const search = new URLSearchParams({ q: query, sort: "created", per_page: "100" });

  try {
    const { items } = await getGithub(env, `/search/issues?${search}`, schema);
    const perRepo = new Map<string, number>();
    const issues: OpenIssue[] = [];
    for (const item of items) {
      const repo = item.repository_url.split("/repos/")[1];
      const project = YC_PROJECTS.find((p) => p.repo.toLowerCase() === repo.toLowerCase());
      const used = perRepo.get(repo) ?? 0;
      if (!project || used >= PER_PROJECT || item.labels.some((label) => TAKEN.test(label.name))) continue;
      perRepo.set(repo, used + 1);
      issues.push({
        project: project.name,
        batch: project.batch,
        repo,
        title: item.title,
        url: item.html_url,
        opened: item.created_at.slice(0, 10),
        comments: item.comments,
      });
    }
    return { status: "ok", issues };
  } catch (error) {
    if (error instanceof SourceStop && error.status === "limited") return { status: "limited" };
    env.onError?.("github", error);
    return { status: "unavailable" };
  }
}
