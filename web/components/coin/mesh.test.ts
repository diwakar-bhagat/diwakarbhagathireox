import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { COIN, LOGO_STROKES } from "@/components/site/Logo";
import { readCoin, STRIDE, UNITS_PER_RADIUS } from "./mesh";

const bytes = readFileSync(join(__dirname, "coin.bin"));
const file = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
const { vertices, indices } = readCoin(file);
const view = new DataView(vertices.buffer, vertices.byteOffset, vertices.byteLength);
const corner = (i: number) => [0, 2, 4].map((at) => view.getInt16(i * STRIDE + at, true) / UNITS_PER_RADIUS);

// True where a needle pushed straight through the coin would hit steel.
function steelAt(x: number, y: number): boolean {
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [corner(indices[i]), corner(indices[i + 1]), corner(indices[i + 2])];
    const side = (p: number[], q: number[]) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
    const sides = [side(a, b), side(b, c), side(c, a)];
    if (sides.every((s) => s > 0) || sides.every((s) => s < 0)) return true;
  }
  return false;
}

const inCoin = (x: number, y: number): [number, number] => [(x - COIN.cx) / COIN.r, -(y - COIN.cy) / COIN.r];

describe("the coin's shape", () => {
  it("is hollow all along the letter the flat logo draws", () => {
    for (const stroke of LOGO_STROKES) {
      const numbers = stroke.match(/-?\d+(\.\d+)?/g)!.map(Number);
      // Every third point of a cubic path lies on the line; the two between only bend it.
      for (let i = 0; i < numbers.length; i += 6) {
        expect(steelAt(...inCoin(numbers[i], numbers[i + 1])), `${numbers[i]},${numbers[i + 1]}`).toBe(false);
      }
    }
  });

  it("is steel around and inside the letter", () => {
    for (const [x, y] of [[0, -0.9], [0.9, 0.05], [-0.85, 0], [0.011, 0.911]]) expect(steelAt(x, y)).toBe(true);
    expect(steelAt(...inCoin(24, 31.2))).toBe(true);
  });

  it("is one radius across and no thicker than a coin", () => {
    let widest = 0;
    let thickest = 0;
    for (let i = 0; i < vertices.length / STRIDE; i++) {
      const [x, y, z] = corner(i);
      widest = Math.max(widest, Math.hypot(x, y));
      thickest = Math.max(thickest, Math.abs(z));
    }
    expect(widest).toBeCloseTo(1, 2);
    expect(thickest).toBeCloseTo(0.1, 3);
  });

  it("refuses a file that was cut short", () => {
    expect(() => readCoin(file.slice(0, 900))).toThrow("incomplete");
  });
});
