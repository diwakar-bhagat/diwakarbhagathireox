import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { SAMPLE_PROOF } from "@/lib/proof/sample";
import type { ProofReport as Report } from "@/lib/proof/types";
import { HandleForm } from "./HandleForm";
import { ProofReport } from "./ProofReport";

const report: Report = {
  generatedAt: "2026-12-14T00:00:00.000Z",
  sources: [
    {
      source: "github",
      handle: "ada",
      url: "https://github.com/ada",
      status: "ok",
      facts: [{ label: "Own public projects", value: "2" }],
      evidence: [{ strength: "reviewed", source: "github", title: "Fix retry", detail: "Merged", url: "https://github.com/x/y/pull/1" }],
    },
    { source: "leetcode", handle: "ada", url: "https://leetcode.com/u/ada", status: "limited", facts: [], evidence: [] },
  ],
  gaps: [{ id: "judged", title: "Pass tests", body: "None yet.", next: "assignment" }],
};

describe("ProofReport", () => {
  it("puts evidence under who checked it, with its link", () => {
    render(<ProofReport report={report} />);
    const reviewed = screen.getByRole("region", { name: "Someone else approved it" });
    expect(within(reviewed).getByRole("link", { name: "Fix retry" })).toHaveAttribute("href", "https://github.com/x/y/pull/1");
    expect(within(screen.getByRole("region", { name: "A judge ran it" })).getByText("Nothing found yet.")).toBeInTheDocument();
  });

  it("says who it hasn't confirmed, which site failed, and what to do next", () => {
    render(<ProofReport report={report} />);
    expect(screen.getByText(/hasn't confirmed who owns these accounts/)).toBeInTheDocument();
    expect(screen.getByText(/LeetCode is limiting/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Choose an assignment" })).toHaveAttribute("href", "/#assignments");
  });

  it("doesn't say nothing was found when no profile could be read", () => {
    render(<ProofReport report={{ ...report, sources: [report.sources[1]], gaps: [] }} />);
    expect(screen.queryByText("Nothing found yet.")).toBeNull();
  });

  it("gives a sample no links", () => {
    render(<ProofReport report={SAMPLE_PROOF} sample />);
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });
});

describe("HandleForm", () => {
  it("keeps what was typed and ties the error to its field", () => {
    render(<HandleForm typed={{ github: "a b" }} errors={{ github: "Enter your GitHub username." }} empty={false} />);
    const field = screen.getByLabelText("GitHub");
    expect(field).toHaveValue("a b");
    expect(field).toBeInvalid();
    expect(field).toHaveAccessibleDescription("Enter your GitHub username.");
    expect(screen.getByRole("alert")).toHaveTextContent("Check the marked names and build the report again.");
  });
});
