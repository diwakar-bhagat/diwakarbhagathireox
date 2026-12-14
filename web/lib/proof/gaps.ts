import type { Gap, SourceResult, Strength } from "./types";

const GAPS: Record<Gap["id"], Gap> = {
  "public-code": {
    id: "public-code",
    title: "Publish one finished project",
    body: "Your GitHub has no public code of your own. Finish an assignment and push the folder.",
    next: "assignment",
  },
  "outside-review": {
    id: "outside-review",
    title: "Get one change merged",
    body: "Nobody outside your own projects has approved your code yet. Pick an open issue and fix it.",
    next: "open-work",
  },
  judged: {
    id: "judged",
    title: "Pass tests you didn't write",
    body: "Nothing here has been run against someone else's tests. Finish an assignment, or solve a medium problem.",
    next: "assignment",
  },
};

// Only names something as missing when the place it would be was actually read.
export function findGaps(sources: SourceResult[]): Gap[] {
  const read = sources.filter((s) => s.status === "ok");
  if (read.length === 0) return [];
  const has = (strength: Strength) => sources.some((s) => s.evidence.some((e) => e.strength === strength));
  const readGithub = read.some((s) => s.source === "github");
  const judges = sources.filter((s) => s.source === "codeforces" || s.source === "leetcode");

  const gaps: Gap[] = [];
  if (readGithub && !has("published")) gaps.push(GAPS["public-code"]);
  if (readGithub && !has("reviewed")) gaps.push(GAPS["outside-review"]);
  if (!has("judged") && judges.every((s) => s.status === "ok")) gaps.push(GAPS.judged);
  return gaps;
}
