import { z } from "zod";
import { SourceStop, count, getJson, readSource } from "./read";
import type { Evidence, Fact, ProofEnv } from "./types";

// LeetCode has no public API. This is the request its own profile page makes, so it can change without notice.
const QUERY = `query ($u: String!) {
  matchedUser(username: $u) { username submitStatsGlobal { acSubmissionNum { difficulty count } } }
  userContestRanking(username: $u) { rating attendedContestsCount topPercentage }
}`;

const schema = z.object({
  data: z.object({
    matchedUser: z
      .object({
        username: z.string(),
        submitStatsGlobal: z.object({ acSubmissionNum: z.array(z.object({ difficulty: z.string(), count: z.number() })) }),
      })
      .nullable(),
    userContestRanking: z
      .object({ rating: z.number(), attendedContestsCount: z.number(), topPercentage: z.number().nullish() })
      .nullish(),
  }),
});

export function readLeetcode(handle: string, env: ProofEnv) {
  const url = `https://leetcode.com/u/${handle}/`;
  return readSource({ source: "leetcode", handle, url }, env, async () => {
    const { data } = await getJson(env, "https://leetcode.com/graphql", schema, {
      method: "POST",
      headers: { "content-type": "application/json", referer: "https://leetcode.com" },
      body: JSON.stringify({ query: QUERY, variables: { u: handle } }),
    });
    if (!data.matchedUser) throw new SourceStop("not_found");

    const solved = (level: string) =>
      data.matchedUser!.submitStatsGlobal.acSubmissionNum.find((row) => row.difficulty === level)?.count ?? 0;
    const harder = solved("Medium") + solved("Hard");
    const facts: Fact[] = [
      { label: "Problems solved", value: count(solved("All")) },
      { label: "Medium and hard", value: count(harder) },
    ];
    const evidence: Evidence[] = [];
    if (harder > 0) {
      evidence.push({
        strength: "judged",
        source: "leetcode",
        title: `${count(harder)} medium and hard ${harder === 1 ? "problem" : "problems"} accepted`,
        detail: `${count(solved("Medium"))} medium, ${count(solved("Hard"))} hard`,
        url,
      });
    }
    const contest = data.userContestRanking;
    if (contest && contest.attendedContestsCount > 0) {
      const rating = String(Math.round(contest.rating));
      facts.push({ label: "Contest rating", value: rating });
      evidence.push({
        strength: "judged",
        source: "leetcode",
        title: `Contest rating ${rating}`,
        detail: `Contests entered: ${count(contest.attendedContestsCount)}`,
        url,
      });
    }
    return { facts, evidence };
  });
}
