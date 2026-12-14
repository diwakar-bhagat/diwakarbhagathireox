import { describe, it, expect } from "vitest";
import { viewOfCoin } from "./orbit";

// How far the coin's face has turned from the viewer, in degrees. 90 is edge-on.
const turnedAway = (degrees: number) => (Math.acos(viewOfCoin((degrees * Math.PI) / 180)[8]) * 180) / Math.PI;
const dot = (m: number[], a: number, b: number) => m[a] * m[b] + m[a + 1] * m[b + 1] + m[a + 2] * m[b + 2];

describe("viewOfCoin", () => {
  it("starts with the face towards you", () => {
    expect(turnedAway(0)).toBeLessThan(10);
  });

  it("shows the face, the edge, the other face and the edge again in one turn", () => {
    expect(turnedAway(90)).toBeCloseTo(90);
    expect(turnedAway(180)).toBeGreaterThan(170);
    expect(turnedAway(270)).toBeCloseTo(90);
  });

  it("keeps the engraving upright and still from side to side all the way round", () => {
    for (let degrees = 0; degrees < 360; degrees++) {
      const [upX, upY] = viewOfCoin((degrees * Math.PI) / 180).slice(3, 5);
      expect(upX).toBe(0);
      expect(upY).toBeGreaterThan(0.98);
    }
  });

  it("only turns the coin, and never stretches or mirrors it", () => {
    const m = viewOfCoin(1.1);
    for (const axis of [0, 3, 6]) expect(dot(m, axis, axis)).toBeCloseTo(1);
    for (const [a, b] of [[0, 3], [3, 6], [0, 6]]) expect(dot(m, a, b)).toBeCloseTo(0);
    expect(m[0] * (m[4] * m[8] - m[5] * m[7]) - m[3] * (m[1] * m[8] - m[2] * m[7]) + m[6] * (m[1] * m[5] - m[2] * m[4])).toBeCloseTo(1);
  });

  it("moves the near side to the right as the angle grows, so a drag follows the finger", () => {
    expect(viewOfCoin(0.1)[6]).toBeGreaterThan(viewOfCoin(0)[6]);
  });
});
