import { describe, it, expect } from "vitest";
import { buildRewrites } from "./rewrites";

describe("buildRewrites", () => {
  it("sends every unmatched route to the legacy client", () => {
    const r = buildRewrites("https://legacy.example.com/");
    expect(r.fallback).toEqual([
      { source: "/:path((?!rounds(?:/|$)).*)", destination: "https://legacy.example.com/:path" },
    ]);
    expect(r.beforeFiles).toEqual([]);
    expect(r.afterFiles).toEqual([]);
  });

  it("keeps /rounds/* out of the fallback so unknown rounds get this site's 404", () => {
    const source = buildRewrites("https://legacy.example.com").fallback[0].source;
    const pattern = new RegExp(`^/${source.slice("/:path(".length, -1)}$`);
    expect(pattern.test("/rounds/dsa")).toBe(false);
    expect(pattern.test("/rounds")).toBe(false);
    expect(pattern.test("/interview")).toBe(true);
    expect(pattern.test("/report/abc")).toBe(true);
    expect(pattern.test("/assets/index-1.js")).toBe(true);
    expect(pattern.test("/roundsabc")).toBe(true);
  });

  it.each([undefined, "", "   "])("throws when the origin is %j", (value) => {
    expect(() => buildRewrites(value)).toThrow("LEGACY_CLIENT_ORIGIN is not set");
  });

  it("rejects an origin that is not http(s)", () => {
    expect(() => buildRewrites("legacy.example.com")).toThrow(
      "LEGACY_CLIENT_ORIGIN must start with http:// or https://",
    );
  });
});
