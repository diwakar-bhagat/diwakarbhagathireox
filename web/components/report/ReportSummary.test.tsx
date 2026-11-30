import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { ReportSummary } from "./ReportSummary";
import { reportFixture } from "@/lib/report.fixture";

describe("ReportSummary", () => {
  it("shows the role and overall score out of 10", () => {
    render(<ReportSummary report={reportFixture} />);
    expect(screen.getByText("Backend Engineer")).toBeInTheDocument();
    expect(screen.getByText("7.2 / 10")).toBeInTheDocument();
  });

  it("labels all five answer-quality scores", () => {
    render(<ReportSummary report={reportFixture} />);
    for (const label of ["Structure", "Examples", "Depth", "Trade-offs", "Clarity"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
  });

  it("lists every question and shows unanswered ones as Not answered, never 0", () => {
    render(<ReportSummary report={reportFixture} />);
    const list = screen.getByRole("list", { name: "Questions" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(4);
    const fourth = within(list).getAllByRole("listitem")[3];
    expect(fourth).toHaveTextContent("Not answered");
    expect(fourth).not.toHaveTextContent(/\b0(\.0)? \/ 10\b/);
  });

  it("puts the weakest answer under Rework this answer first", () => {
    render(<ReportSummary report={reportFixture} />);
    const section = screen.getByRole("region", { name: "Rework this answer first" });
    expect(section).toHaveTextContent("Question two");
    expect(section).toHaveTextContent("Name the trade-off.");
  });
});
