import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RoundDeck } from "./RoundDeck";
import { ROUNDS } from "@/lib/catalog";

const [hr, technical] = ROUNDS;
const card = (name: RegExp) => screen.getByRole("button", { name });

// What shows when interviews are open. closed.test.tsx covers the other state.
vi.mock("@/lib/site", async (original) => ({ ...(await original<typeof import("@/lib/site")>()), INTERVIEWS_OPEN: true }));

describe("RoundDeck", () => {
  it("starts with one round open, so its question is on screen", () => {
    render(<RoundDeck />);
    expect(card(/Technical round/)).toHaveAttribute("aria-pressed", "true");
    expect(card(/HR round/)).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText(technical.sampleQuestion)).toBeVisible();
  });

  it("opens the other round on click and closes the first", async () => {
    render(<RoundDeck />);
    await userEvent.click(card(/HR round/));
    expect(card(/HR round/)).toHaveAttribute("aria-pressed", "true");
    expect(card(/Technical round/)).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText(hr.sampleQuestion)).toBeVisible();
    expect(screen.queryByText(technical.sampleQuestion)).toBeNull();
  });

  it("opens with the keyboard", async () => {
    render(<RoundDeck />);
    card(/HR round/).focus();
    await userEvent.keyboard("{Enter}");
    expect(card(/HR round/)).toHaveAttribute("aria-pressed", "true");
  });

  it("links the open round to interview setup and to its own page", async () => {
    render(<RoundDeck />);
    await userEvent.click(card(/HR round/));
    expect(screen.getByRole("link", { name: "Start this interview" })).toHaveAttribute("href", "/interview");
    expect(screen.getByRole("link", { name: "More about the HR round" })).toHaveAttribute("href", "/rounds/hr");
  });
});
