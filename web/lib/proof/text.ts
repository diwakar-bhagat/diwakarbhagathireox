import { ASSIGNMENTS } from "./assignments";
import type { OpenWork } from "./openwork";

export const assignmentList = () =>
  ASSIGNMENTS.map((a) => `${a.slug}\n  ${a.title} (${a.role}, about ${a.minutes} min, ${a.checks} checks)\n  ${a.summary}`).join("\n\n");

export function workText(work: OpenWork): string {
  if (work.status === "limited") return "GitHub is limiting requests right now. Try again in an hour.";
  if (work.status === "unavailable") return "GitHub couldn't be read. Try again in a few minutes.";
  if (work.issues.length === 0) return "No open issues match right now.";
  return work.issues.map((i) => `${i.project} (YC ${i.batch}), opened ${i.opened}\n  ${i.title}\n  ${i.url}`).join("\n\n");
}
