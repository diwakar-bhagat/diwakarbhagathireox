import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROUNDS, getRound, INTERVIEW_FACTS, formatRoundFacts } from "./catalog";

const server = (path: string) => readFileSync(join(__dirname, "../../server", path), "utf8");

describe("rounds catalog", () => {
  it("lists HR then Technical", () => {
    expect(ROUNDS.map((r) => r.slug)).toEqual(["hr", "technical"]);
  });

  it("returns undefined for an unknown round", () => {
    expect(getRound("dsa")).toBeUndefined();
  });

  it("finds a round by slug", () => {
    expect(getRound("technical")?.name).toBe("Technical round");
  });

  it("formats the shared interview facts", () => {
    expect(formatRoundFacts()).toBe("5 questions · 60–120 s per answer · by voice or typed");
  });
});

describe("catalog matches the server", () => {
  it("uses the interview mode enum from interview.model.js", () => {
    expect(server("models/interview.model.js")).toMatch(/enum:\s*\[\s*"HR"\s*,\s*"Technical"\s*\]/);
    expect(ROUNDS.map((r) => r.mode)).toEqual(["HR", "Technical"]);
  });

  it("uses the question time limits from interview.controller.js", () => {
    const match = server("controllers/interview.controller.js").match(/timeLimit:\s*\[([\d,\s]+)\]\[index\]/);
    expect(match, "time limit array not found").not.toBeNull();
    const limits = match![1].split(",").map(Number);
    expect(limits).toHaveLength(INTERVIEW_FACTS.questionCount);
    expect(Math.min(...limits)).toBe(INTERVIEW_FACTS.answerSecondsMin);
    expect(Math.max(...limits)).toBe(INTERVIEW_FACTS.answerSecondsMax);
  });

  it("derives free interviews from sign-up credits and cost per interview", () => {
    const signUpCredits = Number(server("models/user.model.js").match(/credits:\s*\{[^}]*default:\s*(\d+)/)![1]);
    const cost = Number(server("controllers/interview.controller.js").match(/CREDIT_COST_PER_INTERVIEW\s*=\s*(\d+)/)![1]);
    expect(Math.floor(signUpCredits / cost)).toBe(INTERVIEW_FACTS.freeInterviews);
  });
});
