import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const read = (path: string) => readFileSync(join(__dirname, path));
// A PNG says how wide it is in its 16th to 19th bytes.
const widthOf = (png: Buffer) => png.readUInt32BE(16);

describe("site icon", () => {
  it("does not ship the scaffold's Next.js favicon, or the old letter", () => {
    for (const old of ["favicon.ico", "icon.svg"]) expect(existsSync(join(__dirname, old))).toBe(false);
  });

  it("is big enough for a sharp browser tab and a phone's home screen", () => {
    expect(widthOf(read("icon.png"))).toBe(96);
    expect(widthOf(read("apple-icon.png"))).toBe(180);
  });

  it("is the same image everywhere in the legacy client", () => {
    expect(read("../../client/public/image.png").equals(read("../../client/src/assets/image.png"))).toBe(true);
  });
});
