import { describe, it, expect } from "vitest";
import { viewOfCoin } from "./orbit";

// How much of the front face is turned to the viewer: 1 is straight on, 0 edge-on, below 0 you see the back.
const front = (degrees: number) => viewOfCoin((degrees * Math.PI) / 180)[8];

describe("viewOfCoin", () => {
  it("shows the front, the edge, the back and the other edge in one turn", () => {
    expect(front(0)).toBeGreaterThan(0.9);
    expect(front(90)).toBeCloseTo(0);
    expect(front(180)).toBeLessThan(-0.9);
    expect(front(270)).toBeCloseTo(0);
  });

  it("only turns the coin, never stretches or mirrors it", () => {
    for (const angle of [0, 1, 2.5, 4]) {
      const [a, b, c, d, e, f, g, h, i] = viewOfCoin(angle);
      expect(a * (e * i - f * h) - d * (b * i - c * h) + g * (b * f - c * e)).toBeCloseTo(1);
      for (const column of [[a, b, c], [d, e, f], [g, h, i]]) expect(Math.hypot(...column)).toBeCloseTo(1);
    }
  });

  it("keeps the figure upright on both faces", () => {
    for (const angle of [0, Math.PI]) expect(viewOfCoin(angle)[4]).toBeGreaterThan(0.9);
  });

  it("moves the near side to the right as the angle grows, so a drag follows the finger", () => {
    expect(viewOfCoin(0.1)[6]).toBeGreaterThan(viewOfCoin(0)[6]);
  });
});
