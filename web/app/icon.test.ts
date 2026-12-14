import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { LOGO_STROKES } from "@/components/site/Logo";

const read = (path: string) => readFileSync(join(__dirname, path));

describe("site icon", () => {
  it("does not ship the scaffold's Next.js favicon", () => {
    expect(existsSync(join(__dirname, "favicon.ico"))).toBe(false);
  });

  it("draws the same letter as the header", () => {
    const icon = read("icon.svg").toString();
    expect(LOGO_STROKES).toHaveLength(3);
    for (const stroke of LOGO_STROKES) expect(icon).toContain(stroke);
  });

  it("is the same image everywhere in the legacy client", () => {
    expect(read("../../client/public/image.png").equals(read("../../client/src/assets/image.png"))).toBe(true);
  });
});
