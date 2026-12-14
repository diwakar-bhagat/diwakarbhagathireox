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
  const [screen, print] = readFileSync(join(__dirname, "../app/tokens.css"), "utf8").split("@media print");
  const tokens = readColorTokens(screen);
  const pairs: [string, string][] = [
    ["ink", "paper"],
    ["ink", "paper-raised"],
    ["ink-muted", "paper"],
    ["ink-muted", "paper-raised"],
    ["ink-muted", "panel"],
    ["ink-muted", "card-lit"],
    ["on-ink", "ink"],
    ["on-ink-muted", "ink"],
    ["accent", "paper-raised"],
    ["success", "paper"],
    ["danger", "paper-raised"],
    ["on-accent", "accent"],
    ["accent", "paper"],
    ["danger", "paper"],
  ];

  it.each(pairs)("%s on %s is at least 4.5:1", (fg, bg) => {
    expect(tokens[fg], `missing --color-${fg}`).toBeDefined();
    expect(tokens[bg], `missing --color-${bg}`).toBeDefined();
    expect(contrastRatio(tokens[fg], tokens[bg])).toBeGreaterThanOrEqual(4.5);
  });

  it("field borders on every surface are at least 3:1", () => {
    for (const bg of ["paper", "panel", "paper-raised"]) {
      expect(contrastRatio(tokens["field"], tokens[bg]), bg).toBeGreaterThanOrEqual(3);
    }
  });

  it.each(["ink", "ink-muted", "danger"])("%s on a printed report is at least 4.5:1", (fg) => {
    const onPaper = readColorTokens(print);
    expect(contrastRatio(onPaper[fg], onPaper["paper"])).toBeGreaterThanOrEqual(4.5);
  });
});
