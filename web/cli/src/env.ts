import type { ProofEnv } from "../../lib/proof/types";

const REQUEST_MS = 20_000;

export const env: ProofEnv = {
  fetch: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(REQUEST_MS) }),
  wait: (ms) => new Promise((done) => setTimeout(done, ms)),
  githubToken: process.env.GITHUB_TOKEN || undefined,
  // stdout carries the answer, and in MCP mode the protocol, so problems go to stderr.
  onError: (source, error) => process.stderr.write(`${source}: ${error instanceof Error ? error.message : String(error)}\n`),
};
