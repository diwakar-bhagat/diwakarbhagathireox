import { describe, it, expect, afterEach, vi } from "vitest";
import sitemap from "./sitemap";

afterEach(() => vi.unstubAllEnvs());

describe("sitemap", () => {
  it("lists the homepage, about and every round page on the site URL", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://hireox.in/");
    expect(sitemap().map((e) => e.url)).toEqual([
      "https://hireox.in/",
      "https://hireox.in/about",
      "https://hireox.in/rounds/hr",
      "https://hireox.in/rounds/technical",
    ]);
  });

  it("falls back to hireox.in when the site URL isn't set", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(sitemap()[0].url).toBe("https://hireox.in/");
  });
});
