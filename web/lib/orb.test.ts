import { describe, it, expect } from "vitest";
import { POSES, orbAt, type OrbStop } from "./orb";

const stops: OrbStop[] = [
  { start: 400, end: 400, pose: "field" },
  { start: 1200, end: 1200, pose: "core" },
  { start: 2000, end: 4000, pose: "right" },
  { start: 4800, end: 6000, pose: "left" },
];

describe("orbAt", () => {
  it("holds the first pose above the first stop", () => {
    expect(orbAt(stops, 0)).toEqual(POSES.field);
  });

  it("holds the last pose below the last stop", () => {
    expect(orbAt(stops, 99999)).toEqual(POSES.left);
  });

  it("holds a pose for the whole length of a pinned act", () => {
    expect(orbAt(stops, 2000)).toEqual(POSES.right);
    expect(orbAt(stops, 3100)).toEqual(POSES.right);
    expect(orbAt(stops, 4000)).toEqual(POSES.right);
  });

  it("is between two poses halfway from one to the next", () => {
    const { r } = orbAt(stops, 800);
    expect(r).toBeLessThan(POSES.field.r);
    expect(r).toBeGreaterThan(POSES.core.r);
  });

  it("leaves past one edge and returns from the other, never crossing the text", () => {
    const leaving = orbAt(stops, 4200);
    const arriving = orbAt(stops, 4600);
    expect(leaving.cx).toBeGreaterThan(POSES.right.cx);
    expect(arriving.cx).toBeLessThan(POSES.left.cx);
  });

  it("is off when a page has no stops", () => {
    expect(orbAt([], 100).glow).toBe(0);
  });
});
