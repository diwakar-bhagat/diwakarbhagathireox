import { describe, it, expect } from "vitest";
import { normalizeEmail } from "./newsletter";

describe("normalizeEmail", () => {
  it("trims and lowercases", () => {
    expect(normalizeEmail("  A@B.co ")).toBe("a@b.co");
  });

  it("rejects text that isn't an email", () => {
    expect(normalizeEmail("nope")).toBeNull();
  });

  it("rejects an empty string", () => {
    expect(normalizeEmail("   ")).toBeNull();
  });
});
