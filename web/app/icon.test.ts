import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const read = (path: string) => readFileSync(join(__dirname, path));
// A PNG says how wide it is in its 16th to 19th bytes.
const widthOf = (png: Buffer) => png.readUInt32BE(16);

describe("site icon", () => {
  it("is at addresses that never change, in sizes Google accepts", () => {
    expect(widthOf(read("../public/icon.png")) % 48).toBe(0);
    expect(widthOf(read("../public/apple-icon.png"))).toBe(180);
    expect(read("../public/favicon.ico").readUInt16LE(4)).toBe(3);
    for (const hashed of ["favicon.ico", "icon.png", "apple-icon.png"]) expect(existsSync(join(__dirname, hashed))).toBe(false);
  });

  it("is the same image everywhere in the legacy client", () => {
    expect(read("../../client/public/image.png").equals(read("../../client/src/assets/image.png"))).toBe(true);
  });
});
