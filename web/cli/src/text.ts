import { ASSIGNMENTS } from "../../lib/proof/assignments";
import type { OpenWork } from "../../lib/proof/openwork";
import type { Proof } from "./assignments";

export const HELP = `hireox: show your work before the interview.

  report   --github NAME --codeforces NAME --leetcode NAME --stackoverflow ID
           Read your public profiles and sort the evidence by who checked it.
  work     List open issues in open-source YC projects that nobody has taken.
  list     List the assignments.
  start    ASSIGNMENT [FOLDER]   Put an assignment in a new folder.
  check    [FOLDER]              Run the checks and write proof.json.
  mcp      Run as an MCP server, so Claude Code and other agents can use all of this.

Add --json to report, work or check for output a program can read.
GITHUB_TOKEN is used when it is set. GitHub allows more requests with one.
`;

export const assignmentList = () =>
  ASSIGNMENTS.map((a) => `${a.slug}\n  ${a.title} (${a.role}, about ${a.minutes} min, ${a.checks} checks)\n  ${a.summary}`).join("\n\n");

export function workText(work: OpenWork): string {
  if (work.status === "limited") return "GitHub is limiting requests right now. Try again in an hour, or set GITHUB_TOKEN.";
  if (work.status === "unavailable") return "GitHub couldn't be read. Check your connection and try again.";
  if (work.issues.length === 0) return "No open issues match right now.";
  return work.issues.map((i) => `${i.project} (YC ${i.batch}), opened ${i.opened}\n  ${i.title}\n  ${i.url}`).join("\n\n");
}

export function proofText(proof: Proof): string {
  const lines = [`${proof.title}: ${proof.passed} of ${proof.total} checks passed`, ""];
  for (const check of proof.checks) {
    lines.push(`${check.passed ? "pass" : "FAIL"}  ${check.name}`);
    if (check.reason) lines.push(...check.reason.split("\n").map((line) => `        ${line}`));
  }
  if (proof.unanswered.length > 0) lines.push("", "Still to answer in ANSWERS.md:", ...proof.unanswered.map((q) => `  ${q}`));
  lines.push(
    "",
    "Saved in proof.json. You ran this on your own computer, so the file alone proves little.",
    "Push the folder to a public repository: anyone can run the same checks on it.",
  );
  return lines.join("\n");
}
