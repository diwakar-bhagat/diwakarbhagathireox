import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RoundCard } from "./RoundCard";
import { ROUNDS } from "@/lib/catalog";

const round = ROUNDS[1];

describe("RoundCard", () => {
  it("hides what TARS does until opened", () => {
    render(<RoundCard round={round} />);
    expect(screen.getByRole("button", { name: /Technical round/ })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText(round.sampleQuestion)).not.toBeVisible();
  });

  it("opens on click", async () => {
    render(<RoundCard round={round} />);
    const header = screen.getByRole("button", { name: /Technical round/ });
    await userEvent.click(header);
    expect(header).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(round.sampleQuestion)).toBeVisible();
    expect(screen.getByText("TARS might ask:")).toBeVisible();
  });

  it("opens with the keyboard", async () => {
    render(<RoundCard round={round} />);
    const header = screen.getByRole("button", { name: /Technical round/ });
    header.focus();
    await userEvent.keyboard("{Enter}");
    expect(header).toHaveAttribute("aria-expanded", "true");
  });

  it("links Start an interview to interview setup", () => {
    render(<RoundCard round={round} />);
    expect(screen.getByRole("link", { name: "Start an interview" })).toHaveAttribute("href", "/interview");
  });
});
