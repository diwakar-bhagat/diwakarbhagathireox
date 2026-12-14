import { describe, it, expect } from "vitest";
import { ASSIGNMENTS } from "./assignments";
import { readBrief } from "./brief";

describe("assignment briefs", () => {
  it.each(ASSIGNMENTS.map((a) => [a.slug, a.checks] as const))("reads the whole brief of %s", (slug, checks) => {
    const brief = readBrief(slug);
    expect(brief.intro.length).toBeGreaterThan(1);
    expect(brief.intro[0]).not.toMatch(/^#/);
    expect(brief.example).toContain("const ");
    expect(brief.rules).toHaveLength(checks);
  });
});
