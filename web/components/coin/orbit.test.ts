import { describe, it, expect } from "vitest";
import { driftOfCoin, viewOfCoin } from "./orbit";

// How far the coin's face has turned from the viewer, in degrees. 90 is edge-on.
const turnedAway = (degrees: number) => (Math.acos(viewOfCoin((degrees * Math.PI) / 180)[8]) * 180) / Math.PI;

describe("viewOfCoin", () => {
  it("starts with the figure upright and facing you", () => {
    const [x0, x1, , y0, y1] = viewOfCoin(0);
    expect(turnedAway(0)).toBeLessThan(2);
    expect(x0).toBeGreaterThan(0.999);
    expect(y1).toBeGreaterThan(0.999);
    expect(Math.abs(x1) + Math.abs(y0)).toBeLessThan(0.01);
  });

  it("goes from face to edge and back as bluorng's coin does", () => {
    for (const [degrees, away] of [[30, 21.6], [60, 42.3], [90, 61.4], [120, 77.4], [150, 88.4], [180, 92.4], [270, 61.4]]) {
      expect(turnedAway(degrees)).toBeCloseTo(away, 0);
    }
  });

  it("always keeps the carved face towards you, or the edge", () => {
    for (let degrees = 0; degrees < 360; degrees++) expect(turnedAway(degrees)).toBeLessThan(93);
  });

  it("moves the near side to the right as the angle grows, so a drag follows the finger", () => {
    const [, , towardsX] = [0, 3, 6].map((at) => viewOfCoin(0.1)[at]);
    expect(towardsX).toBeGreaterThan(viewOfCoin(0)[6]);
  });
});

describe("driftOfCoin", () => {
  it("travels the oval filmed on bluorng's coin", () => {
    // Degrees into the turn, then how far right and up its middle was, in radiuses.
    for (const [degrees, right, up] of [[7, 0.26, 0.03], [93, -0.02, 0.18], [179, -0.27, 0], [266, -0.01, -0.18]]) {
      const [x, y] = driftOfCoin((degrees * Math.PI) / 180);
      expect(Math.abs(x - right)).toBeLessThan(0.05);
      expect(Math.abs(y - up)).toBeLessThan(0.05);
    }
  });
});
