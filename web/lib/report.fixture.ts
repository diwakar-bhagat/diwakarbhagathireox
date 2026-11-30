import type { ReportSummaryData } from "./report";

// Test-only data. Never rendered on the site.
export const reportFixture: ReportSummaryData = {
  targetRole: "Backend Engineer",
  overall: { readinessScore10: 7.2, strengths: ["Clear Structure"], weaknesses: ["Trade-off Depth"] },
  cognitive: { structure: 7.5, examples: 6, depth: 5.5, tradeoffs: 4, clarity: 8 },
  questions: [
    { index: 1, text: "Question one", answered: true, score10: 7.5, feedback: "Good." },
    { index: 2, text: "Question two", answered: true, score10: 4, feedback: "Name the trade-off." },
    { index: 3, text: "Question three", answered: true, score10: 4, feedback: "Too general." },
    { index: 4, text: "Question four", answered: false, score10: null, feedback: "" },
  ],
};
