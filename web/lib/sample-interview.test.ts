import { describe, it, expect } from "vitest";
import { INTERVIEW_FACTS } from "./catalog";
import { parseReport } from "./report";
import { SAMPLE_REPORT } from "./sample-interview";

describe("SAMPLE_REPORT", () => {
  it("has the shape the server sends", () => {
    expect(() => parseReport(SAMPLE_REPORT)).not.toThrow();
  });

  it("has as many questions as a real interview", () => {
    expect(SAMPLE_REPORT.questions).toHaveLength(INTERVIEW_FACTS.questionCount);
  });

  it("has a total that matches its own answers and qualities", () => {
    const mean = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length;
    expect(mean(SAMPLE_REPORT.questions.map((q) => q.score10!))).toBeCloseTo(SAMPLE_REPORT.overall.readinessScore10, 5);
    expect(mean(Object.values(SAMPLE_REPORT.cognitive))).toBeCloseTo(SAMPLE_REPORT.overall.readinessScore10, 5);
  });
});
