import { describe, it, expect } from "vitest";
import { CRUISE, dragBy, lingering, release, restingSpin, turn, type Spin } from "./spin";

const play = (from: Spin, hertz: number, seconds: number) => {
  let spin = from;
  for (let i = 0; i < hertz * seconds; i++) spin = turn(spin, 1 / hertz);
  return spin;
};

describe("turn", () => {
  it("puts the coin in the same place on 30, 60, 90 and 120 Hz screens", () => {
    const thrown: Spin = { angle: 0.4, speed: 9, direction: 1 };
    const at60 = play(thrown, 60, 3);
    for (const hertz of [30, 90, 120]) {
      expect(play(thrown, hertz, 3).angle).toBeCloseTo(at60.angle, 6);
      expect(play(thrown, hertz, 3).speed).toBeCloseTo(at60.speed, 6);
    }
  });

  it("starts from rest, so the flat logo doesn't jump when the coin takes over", () => {
    expect(restingSpin()).toEqual({ angle: 0, speed: 0, direction: 1 });
    expect(turn(restingSpin(), 1 / 60).angle).toBeLessThan(0.001);
  });

  it("settles at cruising speed", () => {
    expect(play(restingSpin(), 60, 8).speed).toBeCloseTo(CRUISE, 3);
  });
});

describe("dragging", () => {
  it("moves the near face as far as the finger", () => {
    expect(dragBy(restingSpin(), 30, 60).angle).toBe(0.5);
  });

  it("keeps the finger's speed and direction on release", () => {
    const touches = [{ x: 0, at: 0 }, { x: -20, at: 950 }, { x: -40, at: 1000 }];
    const spin = release(restingSpin(), touches, 1000, 100);
    expect(spin.speed).toBeCloseTo(-4);
    expect(spin.direction).toBe(-1);
    expect(play(spin, 60, 8).speed).toBeCloseTo(-CRUISE, 3);
  });

  it("doesn't throw the coin when the finger stopped before letting go", () => {
    expect(release(restingSpin(), [{ x: 0, at: 0 }, { x: 90, at: 60 }], 900, 100).speed).toBe(0);
  });

  it("limits a very fast flick", () => {
    expect(release(restingSpin(), [{ x: 0, at: 0 }, { x: 900, at: 10 }], 10, 60).speed).toBe(14);
  });
});

describe("lingering", () => {
  // Within 30 degrees of a quarter turn the coin is seen nearly edge-on (components/coin/orbit.ts).
  const thin = (shown: (angle: number) => number) => {
    let count = 0;
    for (let i = 0; i < 1000; i++) if (Math.abs(Math.cos(shown((2 * Math.PI * i) / 1000))) < 0.5) count++;
    return count / 1000;
  };

  it("cuts by a third or more the time a small coin is too thin to read", () => {
    expect(thin(lingering)).toBeLessThan(thin((angle) => angle) * 0.7);
  });

  it("never turns back, and a whole turn is still a whole turn", () => {
    for (let angle = -7; angle < 7; angle += 0.01) expect(lingering(angle + 0.01)).toBeGreaterThan(lingering(angle));
    expect(lingering(2 * Math.PI)).toBeCloseTo(2 * Math.PI);
  });
});
