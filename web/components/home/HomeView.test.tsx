import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { HomeView } from "./HomeView";
import { reportFixture } from "@/lib/report.fixture";

describe("HomeView", () => {
  it("has exactly one h1", () => {
    render(<HomeView report={null} />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("shows both rounds", () => {
    render(<HomeView report={null} />);
    expect(screen.getByText("HR round")).toBeInTheDocument();
    expect(screen.getByText("Technical round")).toBeInTheDocument();
  });

  it("leaves out the report chapter and its link when there is no sample report", () => {
    const { container } = render(<HomeView report={null} />);
    expect(container.querySelector("#report")).toBeNull();
    expect(screen.queryByRole("link", { name: "See a real report" })).toBeNull();
  });

  it("shows the report chapter and its link when there is a sample report", () => {
    const { container } = render(<HomeView report={reportFixture} />);
    expect(container.querySelector("#report")).not.toBeNull();
    expect(screen.getByRole("link", { name: "See a real report" })).toHaveAttribute("href", "#report");
  });

  it("states the free interviews from the catalog", () => {
    render(<HomeView report={null} />);
    expect(screen.getByText("Your first 2 interviews are free.")).toBeInTheDocument();
  });
});

describe("HomeView cost answer", () => {
  it("explains passes after the free interviews", () => {
    render(<HomeView report={null} />);
    expect(
      screen.getByText(/Your first 2 interviews are free\. After that, a Day, Week or Month pass gives you unlimited interviews\./),
    ).toBeInTheDocument();
  });
});
