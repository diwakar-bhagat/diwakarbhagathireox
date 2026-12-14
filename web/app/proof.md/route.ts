import { readHandles } from "@/lib/proof/handles";
import { toMarkdown } from "@/lib/proof/markdown";
import { buildReport } from "@/lib/proof/report";
import { SOURCES } from "@/lib/proof/types";
import { webEnv } from "@/lib/proof/web-env";
import { siteUrl } from "@/lib/site";

export const maxDuration = 60;

// Same reason as the report page: a report is about a person, so search engines don't list it.
const text = (body: string, status = 200) =>
  new Response(body, { status, headers: { "content-type": "text/markdown; charset=utf-8", "x-robots-tag": "noindex" } });

// The report as plain text, for a terminal: curl "https://hireox.in/proof.md?github=octocat"
export async function GET(request: Request): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const { handles, errors } = readHandles(Object.fromEntries(SOURCES.map((source) => [source, params.get(source) ?? ""])));
  const problems = Object.values(errors);
  if (problems.length > 0) return text(`${problems.join("\n")}\n`, 400);
  if (Object.keys(handles).length === 0) {
    return text(`Name at least one profile:\n\n  curl "${siteUrl()}/proof.md?github=octocat"\n\nIt also takes codeforces, leetcode and stackoverflow. Join them with &.\n`, 400);
  }
  return text(toMarkdown(await buildReport(handles, webEnv())));
}
