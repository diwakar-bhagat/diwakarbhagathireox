import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { BackedBy } from "./BackedBy";

describe("BackedBy", () => {
  it("credits contributors next to our own mark", () => {
    const { container } = render(<BackedBy />);
    expect(container).toHaveTextContent(/^Backed by contributors$/);
    expect(container.querySelector("img")?.getAttribute("src")).toContain("head");
  });
});
