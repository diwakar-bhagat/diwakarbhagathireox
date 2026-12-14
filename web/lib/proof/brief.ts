import { readFileSync } from "node:fs";
import { join } from "node:path";

export type Brief = { intro: string[]; example: string; rules: string[] };

export function parseBrief(markdown: string): Brief {
  const [opening, ...sections] = markdown.split(/^## /m);
  const rules = sections.find((s) => s.startsWith("Rules")) ?? "";
  return {
    intro: opening.replace(/^# .*\n/, "").trim().split(/\n\n+/),
    example: markdown.match(/```js\n([\s\S]*?)```/)?.[1].trim() ?? "",
    rules: [...rules.matchAll(/^\d+\. (.+)$/gm)].map((m) => m[1]),
  };
}

// The README that comes with the download, so the page and the assignment can't disagree. Read while the site is built.
export const readBrief = (slug: string): Brief =>
  parseBrief(readFileSync(join(process.cwd(), "cli/assignments", slug, "README.md"), "utf8"));
