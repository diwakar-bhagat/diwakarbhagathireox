import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Footer } from "./Footer";

describe("Footer", () => {
  it("moves the light in the wordmark to where the pointer is", () => {
    const { container } = render(<Footer year={2026} />);
    const word = container.querySelector<HTMLElement>(".fx-wordmark")!;
    word.getBoundingClientRect = () => ({ left: 10, top: 300 }) as DOMRect;
    fireEvent(screen.getByRole("contentinfo"), new MouseEvent("pointermove", { bubbles: true, clientX: 250, clientY: 340 }));
    expect(word.style.getPropertyValue("--light-x")).toBe("240px");
    expect(word.style.getPropertyValue("--light-y")).toBe("40px");
  });

  it("has no Contact link or email without a support email", () => {
    const { container } = render(<Footer year={2026} />);
    expect(screen.queryByRole("link", { name: "Contact" })).toBeNull();
    expect(container.querySelector('a[href^="mailto:"]')).toBeNull();
  });

  it("shows only the copyright in the legal line by default", () => {
    render(<Footer year={2026} />);
    expect(screen.getByTestId("legal-line")).toHaveTextContent(/^© 2026 hireox\.ai$/);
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
