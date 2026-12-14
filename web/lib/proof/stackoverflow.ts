import { z } from "zod";
import { SourceStop, count, dayFromSeconds, getJson, readSource } from "./read";
import type { Evidence, ProofEnv } from "./types";

const API = "https://api.stackexchange.com/2.3";
const SHOWN = 5;
// The default fields plus the question's title as plain text, from /filters/create?include=answer.title&unsafe=true.
const WITH_TITLE = encodeURIComponent("Dh6gvXqpGDFcXRh_.");

const userSchema = z.object({ items: z.array(z.object({ reputation: z.number(), link: z.string() })) });
const answersSchema = z.object({
  items: z.array(
    z.object({ answer_id: z.number(), title: z.string(), score: z.number(), is_accepted: z.boolean(), creation_date: z.number() }),
  ),
});

export function readStackoverflow(id: string, env: ProofEnv) {
  return readSource({ source: "stackoverflow", handle: id, url: `https://stackoverflow.com/users/${id}` }, env, async () => {
    const { items } = await getJson(env, `${API}/users/${id}?site=stackoverflow`, userSchema);
    if (items.length === 0) throw new SourceStop("not_found");
    const answers = await getJson(
      env,
      `${API}/users/${id}/answers?site=stackoverflow&order=desc&sort=votes&pagesize=100&filter=${WITH_TITLE}`,
      answersSchema,
    );
    return {
      facts: [{ label: "Reputation", value: count(items[0].reputation) }],
      evidence: answers.items
        .filter((answer) => answer.is_accepted)
        .slice(0, SHOWN)
        .map((answer): Evidence => ({
          strength: "reviewed",
          source: "stackoverflow",
          title: answer.title,
          detail: `Answer accepted by the person who asked, ${count(answer.score)} ${answer.score === 1 ? "vote" : "votes"}`,
          url: `https://stackoverflow.com/a/${answer.answer_id}`,
          date: dayFromSeconds(answer.creation_date),
        })),
    };
  });
}
