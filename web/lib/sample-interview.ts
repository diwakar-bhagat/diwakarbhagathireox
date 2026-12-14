import { getRound } from "./catalog";
import type { ReportSummaryData } from "./report";

// Written to show how an interview and its report look. Every screen that renders it says "Sample".
const opening = getRound("technical")!.sampleQuestion;

export const SAMPLE_RESUME = {
  role: "Backend engineer",
  jobs: [
    {
      title: "Payments team",
      lines: [
        { before: "Wrote the API that other teams call to take a payment.", claim: "", after: "" },
        { before: "", claim: "Cut API latency by 40%", after: " by caching product reads in Redis." },
        { before: "Moved nightly invoices from one cron job to a queue.", claim: "", after: "" },
      ],
    },
    {
      title: "Platform team",
      lines: [
        { before: "Wrote the on-call guide the team still uses.", claim: "", after: "" },
        { before: "Added query logging to find slow pages.", claim: "", after: "" },
      ],
    },
  ],
  skills: "Node.js, PostgreSQL, Redis, Docker",
} as const;

export const SAMPLE_EXCHANGE = {
  question: opening,
  answer: "Most of it was product reads going to Postgres. We put Redis in front, so they stopped reaching the database.",
  followUp: "What happened to the cached copy when a price changed?",
} as const;

export const SAMPLE_REPORT: ReportSummaryData = {
  targetRole: "Backend engineer",
  overall: { readinessScore10: 6.5, strengths: ["Clarity", "Structure"], weaknesses: ["Trade-offs"] },
  cognitive: { structure: 7.5, examples: 6, depth: 6, tradeoffs: 4.5, clarity: 8.5 },
  questions: [
    {
      index: 1,
      text: opening,
      answered: true,
      score10: 7.5,
      feedback: "You named the slow part and the fix. Add how you measured it, before and after.",
    },
    {
      index: 2,
      text: SAMPLE_EXCHANGE.followUp,
      answered: true,
      score10: 4.5,
      feedback: "You said the cache expires, but not how long a wrong price could stay live. Give the number and why you accepted it.",
    },
    {
      index: 3,
      text: "Why did you move invoices to a queue?",
      answered: true,
      score10: 7,
      feedback: "Clear reason and clear result. Say what happens when one job fails twice.",
    },
    {
      index: 4,
      text: "How did you find the slow pages?",
      answered: true,
      score10: 6,
      feedback: "Good method. Use one real page as the example.",
    },
    {
      index: 5,
      text: "What would you change in that API today?",
      answered: true,
      score10: 7.5,
      feedback: "Specific and honest. Start with the change, then explain it.",
    },
  ],
};
