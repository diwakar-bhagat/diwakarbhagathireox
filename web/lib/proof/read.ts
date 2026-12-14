import type { z } from "zod";
import type { Evidence, Fact, ProofEnv, Source, SourceResult, SourceStatus } from "./types";

// Thrown by a source to stop early with a status the report can explain.
export class SourceStop extends Error {
  constructor(readonly status: Exclude<SourceStatus, "ok">) {
    super(status);
  }
}

export async function getJson<T>(env: ProofEnv, url: string, schema: z.ZodType<T>, init?: RequestInit): Promise<T> {
  const response = await env.fetch(url, init);
  if (response.status === 404) throw new SourceStop("not_found");
  if (response.status === 429 || (response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0")) {
    throw new SourceStop("limited");
  }
  if (response.status === 401) throw new Refused(`${new URL(url).host} refused the sign-in`);
  if (!response.ok) throw new Error(`${new URL(url).host} answered ${response.status}`);
  return schema.parse(await response.json());
}

class Refused extends Error {}

// A token GitHub no longer accepts shouldn't hide data anyone can read, so it is dropped and said.
export async function getGithub<T>(env: ProofEnv, path: string, schema: z.ZodType<T>): Promise<T> {
  const ask = (token?: string) =>
    getJson(env, `https://api.github.com${path}`, schema, {
      headers: {
        accept: "application/vnd.github+json",
        "user-agent": "hireox",
        ...(token && { authorization: `Bearer ${token}` }),
      },
    });
  try {
    return await ask(env.githubToken);
  } catch (error) {
    if (!(error instanceof Refused) || !env.githubToken) throw error;
    env.onError?.("github", new Error("GITHUB_TOKEN was refused. Continuing without it."));
    return ask();
  }
}

export async function readSource(
  base: { source: Source; handle: string; url: string },
  env: ProofEnv,
  read: () => Promise<{ facts: Fact[]; evidence: Evidence[] }>,
): Promise<SourceResult> {
  try {
    return { ...base, status: "ok", ...(await read()) };
  } catch (error) {
    if (!(error instanceof SourceStop)) env.onError?.(base.source, error);
    return { ...base, status: error instanceof SourceStop ? error.status : "unavailable", facts: [], evidence: [] };
  }
}

export const dayFromSeconds = (seconds: number) => new Date(seconds * 1000).toISOString().slice(0, 10);
export const count = (n: number) => new Intl.NumberFormat("en").format(n);
