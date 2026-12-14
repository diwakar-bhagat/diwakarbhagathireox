import { describe, it, expect } from "vitest";
import { buildRewrites } from "./rewrites";
import { LEGACY_ROUTES } from "./site";

describe("buildRewrites", () => {
  it("sends the legacy client's own pages and files to it", () => {
    const r = buildRewrites("https://legacy.example.com/");
    const sources = r.fallback.map((rule) => rule.source);
    for (const path of Object.values(LEGACY_ROUTES)) expect(sources).toContain(path);
    expect(r.fallback).toContainEqual({ source: "/report/:path*", destination: "https://legacy.example.com/report/:path*" });
    expect(r.fallback).toContainEqual({ source: "/assets/:path*", destination: "https://legacy.example.com/assets/:path*" });
    expect(r.beforeFiles).toEqual([]);
    expect(r.afterFiles).toEqual([{ source: "/image.png", destination: "/icon.png" }]);
  });

  it("has no rule that matches everything, so an unknown address is a 404", () => {
    for (const { source } of buildRewrites("https://legacy.example.com").fallback) expect(source).toMatch(/^\/[a-z]+/);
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
