import { readCodeforces } from "./codeforces";
import { findGaps } from "./gaps";
import { readGithub } from "./github";
import { readLeetcode } from "./leetcode";
import { readStackoverflow } from "./stackoverflow";
import { SOURCES, type Handles, type ProofEnv, type ProofReport, type Source, type SourceResult } from "./types";

const READERS: Record<Source, (handle: string, env: ProofEnv) => Promise<SourceResult>> = {
  github: readGithub,
  codeforces: readCodeforces,
  leetcode: readLeetcode,
  stackoverflow: readStackoverflow,
};

export async function buildReport(handles: Handles, env: ProofEnv, now = new Date()): Promise<ProofReport> {
  const wanted = SOURCES.filter((source) => handles[source]);
  const sources = await Promise.all(wanted.map((source) => READERS[source](handles[source]!, env)));
  return { generatedAt: now.toISOString(), sources, gaps: findGaps(sources) };
}

// These answer a browser directly. LeetCode doesn't.
const OPEN_TO_BROWSERS: Source[] = ["github", "codeforces", "stackoverflow"];

// What the server couldn't read, usually because everyone shares its request limit, but the visitor's browser can.
export function unreadSources(report: ProofReport): SourceResult[] {
  return report.sources.filter((s) => (s.status === "limited" || s.status === "unavailable") && OPEN_TO_BROWSERS.includes(s.source));
}

export async function rereadReport(report: ProofReport, env: ProofEnv): Promise<ProofReport> {
  const again = await Promise.all(unreadSources(report).map((s) => READERS[s.source](s.handle, env)));
  const sources = report.sources.map((s) => again.find((a) => a.source === s.source && a.status !== "unavailable") ?? s);
  return { ...report, sources, gaps: findGaps(sources) };
}
