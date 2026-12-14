import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Header } from "./Header";

// What shows when interviews are open. closed.test.tsx covers the other state.
vi.mock("@/lib/site", async (original) => ({ ...(await original<typeof import("@/lib/site")>()), INTERVIEWS_OPEN: true }));

describe("Header", () => {
  it("links Sign in and the proof report", () => {
    render(<Header />);
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/auth");
    expect(screen.getByRole("link", { name: "Proof report" })).toHaveAttribute("href", "/proof");
  });

  it("offers the report in the small-screen menu", async () => {
    render(<Header />);
    await userEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(screen.getByRole("link", { name: "Build my report" })).toHaveAttribute("href", "/proof");
  });

  it("closes the menu with Escape and returns focus to its button", async () => {
    render(<Header />);
    const toggle = screen.getByRole("button", { name: "Menu" });
    await userEvent.click(toggle);
    await userEvent.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("opens and closes the small-screen menu", async () => {
    render(<Header />);
    const toggle = screen.getByRole("button", { name: "Menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById(toggle.getAttribute("aria-controls")!)).toBeVisible();
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});
