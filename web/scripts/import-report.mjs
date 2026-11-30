// Turns a saved GET /api/interview/report/:id response into content/sample-report.json,
// keeping only what the homepage shows. Answers and ids never reach the repo.
// Usage: node scripts/import-report.mjs <saved-response.json>
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";

export function toSampleReport(raw) {
  const p = raw?.reportPayload ?? raw;
  if (!p || !p.overall || !p.cognitive || !Array.isArray(p.questions)) {
    throw new Error("No report found: expected the report endpoint's JSON response");
  }
  const { structure, examples, depth, tradeoffs, clarity } = p.cognitive;
  return {
    targetRole: p.targetRole,
    overall: {
      readinessScore10: p.overall.readinessScore10,
      strengths: p.overall.strengths,
      weaknesses: p.overall.weaknesses,
    },
    cognitive: { structure, examples, depth, tradeoffs, clarity },
    questions: p.questions.map(({ index, text, answered, score10, feedback }) => ({
      index,
      text,
      answered,
      score10,
      feedback,
    })),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const input = process.argv[2];
  if (!input) {
    process.stderr.write("Usage: node scripts/import-report.mjs <saved-response.json>\n");
    process.exit(1);
  }
  const out = fileURLToPath(new URL("../content/sample-report.json", import.meta.url));
  mkdirSync(fileURLToPath(new URL("../content/", import.meta.url)), { recursive: true });
  writeFileSync(out, JSON.stringify(toSampleReport(JSON.parse(readFileSync(input, "utf8"))), null, 2) + "\n");
  process.stdout.write(`Wrote ${out}. Run npm run build to validate it.\n`);
}
