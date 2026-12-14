import type { ProofEnv } from "./types";

const REQUEST_MS = 15_000;
const KEEP_SECONDS = 3600;

// Answers are kept for an hour, so opening a shared report again doesn't spend the sites' request limits.
export const webEnv = (): ProofEnv => ({
  fetch: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(REQUEST_MS), next: { revalidate: KEEP_SECONDS } }),
  wait: (ms) => new Promise((done) => setTimeout(done, ms)),
  githubToken: process.env.GITHUB_TOKEN || undefined,
  onError: (source, error) => console.error(`proof report: ${source} failed`, error),
});
