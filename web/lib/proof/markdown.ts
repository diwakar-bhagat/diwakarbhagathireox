import { OWNERSHIP_NOTE, problemWith, readOn } from "./copy";
import { SOURCE_NAMES, STRENGTHS, STRENGTH_COPY, type ProofReport } from "./types";

// Titles come from other people's repositories, so they can't be allowed to form links of their own.
const plain = (text: string) => text.replace(/\s+/g, " ").replace(/[\\[\]<>`*_]/g, "\\$&");

export function toMarkdown(report: ProofReport): string {
  const lines = ["# Proof report", "", `${readOn(report.generatedAt)} ${OWNERSHIP_NOTE}`, ""];

  for (const source of report.sources) {
    const problem = problemWith(source);
    lines.push(
      problem
        ? `- ${problem}`
        : `- [${SOURCE_NAMES[source.source]}: ${plain(source.handle)}](${source.url}) ${source.facts.map((f) => `${f.label}: ${f.value}`).join(", ")}`,
    );
  }

  const evidence = report.sources.flatMap((s) => s.evidence);
  for (const strength of STRENGTHS) {
    lines.push("", `## ${STRENGTH_COPY[strength].title}`, "", STRENGTH_COPY[strength].body, "");
    const items = evidence.filter((e) => e.strength === strength);
    if (items.length === 0) lines.push("Nothing found yet.");
    for (const e of items) lines.push(`- [${plain(e.title)}](${e.url}) ${plain(e.detail)}${e.date ? `, ${e.date}` : ""}`);
  }

  if (report.gaps.length > 0) {
    lines.push("", "## What to do next", "");
    for (const gap of report.gaps) lines.push(`- **${gap.title}.** ${gap.body}`);
  }
  return `${lines.join("\n")}\n`;
}
