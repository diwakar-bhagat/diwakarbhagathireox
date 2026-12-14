import { describe, it, expect, afterEach, vi } from "vitest";
import { assignmentGraph, pageSeo, siteGraph, teamGraph } from "./seo";
import { DIWAKAR_PROFILES } from "./site";

afterEach(() => vi.unstubAllEnvs());

describe("search data", () => {
  it("gives a page its own address, title and picture for search and shared links", () => {
    const seo = pageSeo({ title: "Open work", description: "Issues.", path: "/open-work" });
    expect(seo.title).toBe("Open work · hireox");
    expect(seo.alternates?.canonical).toBe("/open-work");
    expect(seo.openGraph).toMatchObject({ url: "/open-work", siteName: "hireox", images: ["/opengraph-image"] });
  });

  it("puts the name first on the homepage, where people search for it", () => {
    expect(pageSeo({ title: "turn code into proof", description: "D.", path: "/" }).title).toBe("hireox: turn code into proof");
  });

  it("names the site and connects it to every one of Diwakar's profiles", () => {
    const [organization, website] = siteGraph()["@graph"];
    expect(website).toMatchObject({ name: "hireox" });
    expect(organization.sameAs).toContain("https://www.linkedin.com/company/hireox/");
    expect(organization.member?.sameAs).toEqual(DIWAKAR_PROFILES.map((p) => p.href));
  });

  it("moves every address when the site moves to a new domain", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://hireox.ai");
    const own = JSON.stringify([siteGraph(), teamGraph([]), assignmentGraph({ slug: "a", title: "A", summary: "B", minutes: 60 })]);
    expect(own).toContain("https://hireox.ai/assignments/a");
    expect(own).not.toContain("https://hireox.in");
  });
});
