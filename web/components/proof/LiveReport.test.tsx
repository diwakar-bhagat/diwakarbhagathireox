import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LiveReport } from "./LiveReport";
import type { ProofReport } from "@/lib/proof/types";

const limited: ProofReport = {
  generatedAt: "2026-12-15T10:00:00.000Z",
  sources: [{ source: "github", handle: "ada", url: "https://github.com/ada", status: "limited", facts: [], evidence: [] }],
  gaps: [],
};

afterEach(() => vi.unstubAllGlobals());

describe("LiveReport", () => {
  it("finishes the report in the browser when the server was refused", async () => {
    vi.stubGlobal("fetch", async (url: string) =>
      new Response(JSON.stringify(
        url.includes("/search/") ? { total_count: 0, items: [] } : url.includes("/repos") ? [] : { login: "ada", html_url: "https://github.com/ada", created_at: "2020-01-01T00:00:00Z" },
      )));
    render(<LiveReport report={limited} />);
    expect(screen.getByText("Reading GitHub from your browser.")).toBeVisible();
    expect(await screen.findByText("On GitHub since")).toBeVisible();
    expect(screen.queryByText(/limiting requests/)).toBeNull();
  });

  it("says what happened when the browser is refused too", async () => {
    vi.stubGlobal("fetch", async () => new Response("{}", { status: 429 }));
    render(<LiveReport report={limited} />);
    expect(await screen.findByText(/GitHub is limiting requests right now/)).toBeVisible();
  });

  it("copies the report's link", async () => {
    userEvent.setup();
    render(<LiveReport report={{ ...limited, sources: [] }} />);
    await userEvent.click(screen.getByRole("button", { name: "Copy link" }));
    expect(await screen.findByText("Link copied")).toBeVisible();
    expect(await navigator.clipboard.readText()).toBe(window.location.href);
  });
});
