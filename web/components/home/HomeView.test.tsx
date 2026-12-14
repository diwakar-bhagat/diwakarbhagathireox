import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ASSIGNMENTS } from "@/lib/proof/assignments";
import { WORK_PLACES, YC_PROJECTS } from "@/lib/proof/projects";
import { HomeView } from "./HomeView";

describe("HomeView", () => {
  it("has exactly one h1 and asks for a GitHub username", () => {
    render(<HomeView />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByLabelText("GitHub username")).toBeRequired();
  });

  it("calls the sample report a sample", () => {
    render(<HomeView />);
    expect(screen.getByText(/^Sample report\./)).toBeInTheDocument();
  });

  it("lists every assignment with its number of checks", () => {
    render(<HomeView />);
    for (const a of ASSIGNMENTS) {
      expect(screen.getByRole("heading", { name: a.title })).toBeInTheDocument();
      expect(screen.getByText(`${a.role} · ${a.minutes} min · ${a.checks} checks`)).toBeInTheDocument();
    }
  });

  it("reads each moving logo out once, says they aren't partners, and can stop them", async () => {
    render(<HomeView />);
    expect(within(screen.getByRole("list", { name: "Places to find work" })).getAllByRole("link")).toHaveLength(WORK_PLACES.length);
    expect(within(screen.getByRole("list", { name: "Open-source Y Combinator projects" })).getAllByRole("link")).toHaveLength(YC_PROJECTS.length);
    expect(screen.getByText(/None of them work with hireox/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Pause motion" }));
    expect(screen.getByRole("button", { name: "Play motion" })).toBeInTheDocument();
  });

  it("shows a logo for every place and project, named and linked to its own page", () => {
    render(<HomeView />);
    const expected = [
      ...WORK_PLACES.map((p) => ({ name: p.name, url: p.url })),
      ...YC_PROJECTS.map((p) => ({ name: p.name, url: `https://github.com/${p.repo}/issues` })),
    ];
    for (const { name, url } of expected) {
      const link = screen.getByRole("link", { name: new RegExp(`^${name}, `) });
      expect(link).toHaveAttribute("href", url);
      const file = link.querySelector("img")?.getAttribute("src") ?? "missing";
      expect(existsSync(join(process.cwd(), "public", file)), file).toBe(true);
    }
  });
});
