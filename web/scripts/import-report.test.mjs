import { test } from "node:test";
import assert from "node:assert/strict";
import { toSampleReport } from "./import-report.mjs";

const payload = {
  interviewId: "665f",
  createdAt: "2026-11-01",
  targetRole: "Backend Engineer",
  overall: { readinessScore10: 7.2, roleFitPercent: 60, strengths: ["Clear"], weaknesses: ["Depth"] },
  cognitive: { structure: 7, examples: 6, depth: 5, tradeoffs: 4, clarity: 8 },
  questions: [
    { index: 1, text: "Q1", answered: true, score10: 7, feedback: "Good.", evaluation: { x: 1 }, taggedSkills: ["Go"] },
  ],
  blueprint: { days: [] },
};
const apiResponse = {
  role: "Backend Engineer",
  questions: [{ question: "Q1", answer: "My full private answer", score: 7 }],
  reportPayload: payload,
};

test("reads reportPayload from the API response", () => {
  assert.equal(toSampleReport(apiResponse).targetRole, "Backend Engineer");
});

test("also accepts a bare payload", () => {
  assert.equal(toSampleReport(payload).targetRole, "Backend Engineer");
});

test("keeps only what the homepage shows", () => {
  assert.deepEqual(toSampleReport(apiResponse), {
    targetRole: "Backend Engineer",
    overall: { readinessScore10: 7.2, strengths: ["Clear"], weaknesses: ["Depth"] },
    cognitive: { structure: 7, examples: 6, depth: 5, tradeoffs: 4, clarity: 8 },
    questions: [{ index: 1, text: "Q1", answered: true, score10: 7, feedback: "Good." }],
  });
});

test("never carries the candidate's answers", () => {
  assert.ok(!JSON.stringify(toSampleReport(apiResponse)).includes("My full private answer"));
});

test("rejects input without a report", () => {
  assert.throws(() => toSampleReport({ message: "Forbidden" }), /No report found/);
});
