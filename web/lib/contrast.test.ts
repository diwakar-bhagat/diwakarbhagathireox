import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { contrastRatio, readColorTokens } from "./contrast";

describe("contrastRatio", () => {
  it("is 21 for black on white", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
  });

  it("is about 4.5 for #777 on white", () => {
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 1);
  });

  it("accepts 3-digit hex", () => {
    expect(contrastRatio("#000", "#fff")).toBeCloseTo(21, 1);
  });
});

describe("design tokens", () => {
  const tokens = readColorTokens(readFileSync(join(__dirname, "../app/tokens.css"), "utf8"));
  const pairs: [string, string][] = [
    ["ink", "paper"],
    ["ink", "paper-raised"],
    ["ink-muted", "paper"],
    ["ink-muted", "paper-raised"],
    ["on-accent", "accent"],
    ["accent", "paper"],
    ["danger", "paper"],
  ];

  it.each(pairs)("%s on %s is at least 4.5:1", (fg, bg) => {
    expect(tokens[fg], `missing --color-${fg}`).toBeDefined();
    expect(tokens[bg], `missing --color-${bg}`).toBeDefined();
    expect(contrastRatio(tokens[fg], tokens[bg])).toBeGreaterThanOrEqual(4.5);
  });
});
