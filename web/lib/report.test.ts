import { describe, it, expect } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseReport, pickAnswerToRework } from "./report";
import { loadSampleReport } from "./load-report";
import { reportFixture } from "./report.fixture";

describe("pickAnswerToRework", () => {
  it("picks the lowest-scored answer, earliest on ties", () => {
    expect(pickAnswerToRework(reportFixture.questions)?.index).toBe(2);
  });

  it("returns null when nothing was answered", () => {
    const unanswered = reportFixture.questions.map((q) => ({ ...q, answered: false, score10: null }));
    expect(pickAnswerToRework(unanswered)).toBeNull();
  });
});

describe("parseReport", () => {
  it("rejects a report without cognitive scores", () => {
    expect(() => parseReport({ ...reportFixture, cognitive: undefined })).toThrow();
  });

  it("keeps a null score for an unanswered question", () => {
    expect(parseReport(reportFixture).questions[3].score10).toBeNull();
  });

  it("strips fields the homepage doesn't show", () => {
    const parsed = parseReport({ ...reportFixture, interviewId: "abc", createdAt: "2026-01-01" });
    expect(parsed).not.toHaveProperty("interviewId");
    expect(parsed).not.toHaveProperty("createdAt");
  });
});

describe("loadSampleReport", () => {
  it("returns null when there is no sample report", () => {
    expect(loadSampleReport(mkdtempSync(join(tmpdir(), "hx-")))).toBeNull();
  });

  it("throws when the sample report is invalid", () => {
    const dir = mkdtempSync(join(tmpdir(), "hx-"));
    mkdirSync(join(dir, "content"));
    writeFileSync(join(dir, "content/sample-report.json"), JSON.stringify({ targetRole: "x" }));
    expect(() => loadSampleReport(dir)).toThrow();
  });

  it("loads a valid sample report", () => {
    const dir = mkdtempSync(join(tmpdir(), "hx-"));
    mkdirSync(join(dir, "content"));
    writeFileSync(join(dir, "content/sample-report.json"), JSON.stringify(reportFixture));
    expect(loadSampleReport(dir)?.targetRole).toBe("Backend Engineer");
  });
});
