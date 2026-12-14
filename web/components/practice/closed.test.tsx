import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { closedRedirects, LEGACY_ROUTES } from "@/lib/site";
import { Header } from "@/components/site/Header";
import RoundPage from "@/app/rounds/[slug]/page";
import { PracticeView } from "./PracticeView";

vi.mock("@/lib/site", async (original) => ({ ...(await original<typeof import("@/lib/site")>()), INTERVIEWS_OPEN: false }));

const needsApi = (container: HTMLElement) =>
  Array.from(container.querySelectorAll("a"))
    .map((link) => link.getAttribute("href"))
    .filter((href) => (Object.values(LEGACY_ROUTES) as (string | null)[]).includes(href));

describe("while interviews are closed", () => {
  it("links to nothing that needs the API", async () => {
    expect(needsApi(render(<Header />).container)).toEqual([]);
    expect(needsApi(render(<PracticeView report={null} />).container)).toEqual([]);
    expect(needsApi(render(await RoundPage({ params: Promise.resolve({ slug: "hr" }) })).container)).toEqual([]);
  });

  it("says why, sells nothing and offers the proof report", () => {
    render(<PracticeView report={null} />);
    expect(screen.getByText(/New interviews are closed/)).toBeInTheDocument();
    expect(screen.queryByText("₹99")).toBeNull();
    expect(screen.getByRole("link", { name: "Build my report" })).toHaveAttribute("href", "/proof");
  });

  it("sends old bookmarks to the page that explains it, without browsers remembering", () => {
    expect(closedRedirects()).toContainEqual({ source: "/auth/:rest*", destination: "/practice", permanent: false });
    expect(closedRedirects()).toHaveLength(4);
  });
});
