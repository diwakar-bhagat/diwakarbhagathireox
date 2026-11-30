import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

// The part of the server's report payload (buildReportPayload in
// server/controllers/interview.controller.js) that the homepage shows.
export const ReportSummarySchema = z.object({
  targetRole: z.string(),
  overall: z.object({
    readinessScore10: z.number(),
    strengths: z.array(z.string()),
    weaknesses: z.array(z.string()),
  }),
  cognitive: z.object({
    structure: z.number(),
    examples: z.number(),
    depth: z.number(),
    tradeoffs: z.number(),
    clarity: z.number(),
  }),
  questions: z.array(
    z.object({
      index: z.number(),
      text: z.string(),
      answered: z.boolean(),
      score10: z.number().nullable(),
      feedback: z.string(),
    }),
  ),
});

export type ReportSummaryData = z.infer<typeof ReportSummarySchema>;
export type ReportQuestion = ReportSummaryData["questions"][number];

export function parseReport(json: unknown): ReportSummaryData {
  return ReportSummarySchema.parse(json);
}

export function loadSampleReport(dir: string = process.cwd()): ReportSummaryData | null {
  const file = join(dir, "content", "sample-report.json");
  if (!existsSync(file)) return null;
  return parseReport(JSON.parse(readFileSync(file, "utf8")));
}

export function pickAnswerToRework(questions: ReportQuestion[]): ReportQuestion | null {
  let weakest: ReportQuestion | null = null;
  for (const q of questions) {
    if (!q.answered || q.score10 === null) continue;
    if (!weakest || q.score10 < weakest.score10!) weakest = q;
  }
  return weakest;
}
