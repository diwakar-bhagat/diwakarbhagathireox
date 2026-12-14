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
