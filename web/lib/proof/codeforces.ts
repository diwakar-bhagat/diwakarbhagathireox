import { z } from "zod";
import { SourceStop, count, dayFromSeconds, readSource } from "./read";
import type { Evidence, Fact, ProofEnv } from "./types";

const API = "https://codeforces.com/api";
const SUBMISSIONS = 1000;
// Codeforces allows one request every two seconds.
const PAUSE_MS = 2100;

const infoSchema = z.array(
  z.object({ handle: z.string(), rating: z.number().optional(), maxRating: z.number().optional(), maxRank: z.string().optional() }),
);
const ratingSchema = z.array(z.object({ contestId: z.number() }));
const statusSchema = z.array(
  z.object({
    id: z.number(),
    creationTimeSeconds: z.number(),
    verdict: z.string().optional(),
    problem: z.object({ contestId: z.number().optional(), index: z.string(), name: z.string(), rating: z.number().optional() }),
  }),
);

async function call<T>(env: ProofEnv, path: string, schema: z.ZodType<T>, retry = true): Promise<T> {
  const response = await env.fetch(`${API}/${path}`);
  const body = z.object({ status: z.string(), comment: z.string().optional(), result: z.unknown().optional() }).parse(await response.json());
  if (body.status === "OK") return schema.parse(body.result);
  if (body.comment?.includes("not found")) throw new SourceStop("not_found");
  if (!body.comment?.includes("limit exceeded")) throw new Error(`codeforces.com: ${body.comment}`);
  if (!retry) throw new SourceStop("limited");
  await env.wait(PAUSE_MS);
  return call(env, path, schema, false);
}

export function readCodeforces(handle: string, env: ProofEnv) {
  const url = `https://codeforces.com/profile/${handle}`;
  return readSource({ source: "codeforces", handle, url }, env, async () => {
    const [user] = await call(env, `user.info?handles=${handle}`, infoSchema);
    const contests = await call(env, `user.rating?handle=${handle}`, ratingSchema);
    const submissions = await call(env, `user.status?handle=${handle}&from=1&count=${SUBMISSIONS}`, statusSchema);

    const solved = new Map<string, (typeof submissions)[number]>();
    for (const s of submissions) if (s.verdict === "OK") solved.set(`${s.problem.contestId}-${s.problem.name}`, s);
    const hardest = [...solved.values()]
      .filter((s) => s.problem.rating && s.problem.contestId)
      .sort((a, b) => b.problem.rating! - a.problem.rating!)
      .slice(0, 3);

    const facts: Fact[] = [];
    const evidence: Evidence[] = [];
    if (user.maxRating) {
      const value = user.maxRank ? `${user.maxRating} (${user.maxRank})` : String(user.maxRating);
      facts.push({ label: "Highest rating", value }, { label: "Rated contests", value: count(contests.length) });
      evidence.push({
        strength: "judged",
        source: "codeforces",
        title: `Highest contest rating ${value}`,
        detail: `From ${new Intl.PluralRules("en").select(contests.length) === "one" ? "1 rated contest" : `${count(contests.length)} rated contests`}`,
        url: `https://codeforces.com/contests/with/${handle}`,
      });
    }
    facts.push({
      label: "Problems solved",
      value: submissions.length === SUBMISSIONS ? `${count(solved.size)} in the latest ${count(SUBMISSIONS)} tries` : count(solved.size),
    });
    evidence.push(
      ...hardest.map((s): Evidence => ({
        strength: "judged",
        source: "codeforces",
        title: s.problem.name,
        detail: `Accepted, rated ${s.problem.rating}`,
        url: `https://codeforces.com/contest/${s.problem.contestId}/submission/${s.id}`,
        date: dayFromSeconds(s.creationTimeSeconds),
      })),
    );
    return { facts, evidence };
  });
}
