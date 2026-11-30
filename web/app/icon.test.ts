import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

describe("site icon", () => {
  it("does not ship the scaffold's Next.js favicon", () => {
    expect(existsSync(join(__dirname, "favicon.ico"))).toBe(false);
  });

  it("uses the HireOX icon the legacy client uses", () => {
    const icon = readFileSync(join(__dirname, "icon.png"));
    const legacy = readFileSync(join(__dirname, "../../client/public/image.png"));
    expect(icon.equals(legacy)).toBe(true);
  });
});
