import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { PracticeView } from "./PracticeView";
import { reportFixture } from "@/lib/report.fixture";

// What shows when interviews are open. closed.test.tsx covers the other state.
vi.mock("@/lib/site", async (original) => ({ ...(await original<typeof import("@/lib/site")>()), INTERVIEWS_OPEN: true }));

describe("PracticeView", () => {
  it("has exactly one h1", () => {
    render(<PracticeView report={null} />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("shows both rounds", () => {
    render(<PracticeView report={null} />);
    expect(screen.getByRole("button", { name: /HR round/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Technical round/ })).toBeInTheDocument();
  });

  it("labels the sample report as a sample when there is no real one", () => {
    render(<PracticeView report={null} />);
    expect(screen.getByText(/^Sample report\./)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See a report" })).toHaveAttribute("href", "#report");
  });

  it("shows the real report, and doesn't call it a sample, when there is one", () => {
    render(<PracticeView report={reportFixture} />);
    expect(screen.getByText(reportFixture.targetRole)).toBeInTheDocument();
    expect(screen.queryByText(/^Sample report/)).toBeNull();
  });

  it("labels the sample interview", () => {
    render(<PracticeView report={null} />);
    expect(screen.getByText("Sample interview")).toBeInTheDocument();
  });

  it("shows every pass with its price", () => {
    render(<PracticeView report={null} />);
    for (const price of ["₹99", "₹499", "₹999"]) expect(screen.getByText(price)).toBeInTheDocument();
  });

  it("states the free interviews from the catalog", () => {
    render(<PracticeView report={null} />);
    expect(screen.getByText("Your first 2 interviews are free.")).toBeInTheDocument();
  });
});

describe("PracticeView cost answer", () => {
  it("explains passes after the free interviews", () => {
    render(<PracticeView report={null} />);
    expect(
      screen.getByText(/Your first 2 interviews are free\. After that, a Day, Week or Month pass gives you up to 10 interviews a day\./),
    ).toBeInTheDocument();
  });
});
