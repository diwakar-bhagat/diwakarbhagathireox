import { describe, it, expect } from "vitest";
import { buildRewrites } from "./rewrites";

describe("buildRewrites", () => {
  it("sends every unmatched route to the legacy client", () => {
    const r = buildRewrites("https://legacy.example.com/");
    expect(r.fallback).toEqual([
      { source: "/:path*", destination: "https://legacy.example.com/:path*" },
    ]);
    expect(r.beforeFiles).toEqual([]);
    expect(r.afterFiles).toEqual([]);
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
