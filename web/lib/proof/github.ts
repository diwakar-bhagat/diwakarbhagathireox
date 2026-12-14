import { z } from "zod";
import { count, getGithub, readSource } from "./read";
import type { Evidence, ProofEnv } from "./types";

const SHOWN = 5;

const userSchema = z.object({ login: z.string(), html_url: z.string(), created_at: z.string() });
const searchSchema = z.object({
  total_count: z.number(),
  items: z.array(
    z.object({
      title: z.string(),
      html_url: z.string(),
      repository_url: z.string(),
      author_association: z.string(),
      pull_request: z.object({ merged_at: z.string().nullish() }),
    }),
  ),
});
const reposSchema = z.array(
  z.object({
    name: z.string(),
    html_url: z.string(),
    description: z.string().nullable(),
    fork: z.boolean(),
    archived: z.boolean(),
    size: z.number(),
    stargazers_count: z.number(),
    language: z.string().nullable(),
    pushed_at: z.string().nullable(),
  }),
);

// Owners, members and collaborators can merge their own changes, so theirs prove nothing about review.
const CAN_MERGE_OWN = new Set(["OWNER", "MEMBER", "COLLABORATOR"]);

export function readGithub(handle: string, env: ProofEnv) {
  return readSource({ source: "github", handle, url: `https://github.com/${handle}` }, env, async () => {
    const user = await getGithub(env, `/users/${handle}`, userSchema);
    const query = encodeURIComponent(`author:${user.login} type:pr is:merged -user:${user.login}`);
    const [merged, repos] = await Promise.all([
      getGithub(env, `/search/issues?q=${query}&sort=updated&per_page=100`, searchSchema),
      getGithub(env, `/users/${user.login}/repos?per_page=100&sort=pushed`, reposSchema),
    ]);

    const approved = merged.items.filter((item) => !CAN_MERGE_OWN.has(item.author_association));
    const own = repos
      // A repository named after its owner is their profile page, not a project.
      .filter((repo) => !repo.fork && !repo.archived && repo.size > 0 && repo.name !== user.login)
      .sort((a, b) => b.stargazers_count - a.stargazers_count);
    const seenAll = merged.total_count <= merged.items.length;

    const evidence: Evidence[] = [
      ...approved.slice(0, SHOWN).map((item): Evidence => ({
        strength: "reviewed",
        source: "github",
        title: item.title,
        detail: `Merged into ${item.repository_url.split("/repos/")[1]} by someone else`,
        url: item.html_url,
        date: item.pull_request.merged_at?.slice(0, 10),
      })),
      ...own.slice(0, SHOWN).map((repo): Evidence => ({
        strength: "published",
        source: "github",
        title: repo.name,
        detail: repo.description || repo.language || "No description",
        url: repo.html_url,
        date: repo.pushed_at?.slice(0, 10),
      })),
    ];

    return {
      facts: [
        {
          label: "Changes merged by other people",
          value: seenAll ? count(approved.length) : `${count(approved.length)} of the latest ${merged.items.length}`,
        },
        { label: "Own public projects", value: repos.length === 100 ? `${own.length} of the latest 100` : count(own.length) },
        { label: "On GitHub since", value: user.created_at.slice(0, 4) },
      ],
      evidence,
    };
  });
}
