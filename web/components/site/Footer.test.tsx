import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "./Footer";

describe("Footer", () => {
  it("has no Contact link or email without a support email", () => {
    const { container } = render(<Footer year={2026} />);
    expect(screen.queryByRole("link", { name: "Contact" })).toBeNull();
    expect(container.querySelector('a[href^="mailto:"]')).toBeNull();
  });

  it("shows only the copyright in the legal line by default", () => {
    render(<Footer year={2026} />);
    expect(screen.getByTestId("legal-line")).toHaveTextContent(/^© 2026 HireOX$/);
  });

  it("links Contact when a support email is set", () => {
    render(<Footer year={2026} supportEmail="help@x.in" />);
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "mailto:help@x.in");
  });

  it("gives every link a target", () => {
    const { container } = render(<Footer year={2026} supportEmail="help@x.in" legalEntity="Acme LLP" />);
    const links = Array.from(container.querySelectorAll("a"));
    expect(links.length).toBeGreaterThan(0);
    for (const a of links) expect(a.getAttribute("href")).toBeTruthy();
  });
});
