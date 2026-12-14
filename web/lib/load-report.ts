import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseReport, type ReportSummaryData } from "./report";

// Kept apart from report.ts, which client components import.
export function loadSampleReport(dir: string = process.cwd()): ReportSummaryData | null {
  const file = join(dir, "content", "sample-report.json");
  if (!existsSync(file)) return null;
  return parseReport(JSON.parse(readFileSync(file, "utf8")));
}
