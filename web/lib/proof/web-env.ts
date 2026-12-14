import type { ProofEnv } from "./types";

const REQUEST_MS = 15_000;
const KEEP_SECONDS = 3600;

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

// GitHub sometimes closes a connection before answering. fetch reports that as a TypeError, and asking again works.
async function steadyFetch(url: string, init?: RequestInit): Promise<Response> {
  const ask = () => fetch(url, { ...init, signal: AbortSignal.timeout(REQUEST_MS) });
  try {
    return await ask();
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    return ask();
  }
}

// Answers are kept for an hour, so opening a shared report again doesn't spend the sites' request limits.
export const webEnv = (): ProofEnv => ({
  fetch: (url, init) => steadyFetch(url, { ...init, next: { revalidate: KEEP_SECONDS } }),
  wait,
  githubToken: process.env.GITHUB_TOKEN || undefined,
  onError: (source, error) => console.error(`proof report: ${source} failed`, error),
});

// Runs on the visitor's own connection, which has its own request limits.
export const browserEnv = (): ProofEnv => ({
  fetch: steadyFetch,
  wait,
  onError: (source, error) => console.error(`proof report: ${source} failed in the browser`, error),
});
