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

  it("reads each moving name out once, says they aren't partners, and can stop them", async () => {
    render(<HomeView />);
    expect(within(screen.getByRole("list", { name: "Places to find work" })).getAllByRole("link")).toHaveLength(WORK_PLACES.length);
    expect(within(screen.getByRole("list", { name: "Open-source Y Combinator projects" })).getAllByRole("link")).toHaveLength(YC_PROJECTS.length);
    expect(screen.getByText(/None of these work with hireox/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Pause motion" }));
    expect(screen.getByRole("button", { name: "Play motion" })).toBeInTheDocument();
  });
});
