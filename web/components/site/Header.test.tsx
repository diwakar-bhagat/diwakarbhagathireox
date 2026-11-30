import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Header } from "./Header";

describe("Header", () => {
  it("links the primary action to the interview setup", () => {
    render(<Header />);
    const starts = screen.getAllByRole("link", { name: "Start a free interview" });
    expect(starts.length).toBeGreaterThan(0);
    for (const a of starts) expect(a).toHaveAttribute("href", "/interview");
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
