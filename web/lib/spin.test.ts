import { describe, it, expect } from "vitest";
import { CRUISE, dragBy, facing, lingering, release, restingSpin, turn, type Spin } from "./spin";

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

describe("facing", () => {
  it("never turns the letter's back to the reader", () => {
    for (let angle = -20; angle < 20; angle += 0.01) expect(Math.cos(facing(angle))).toBeGreaterThanOrEqual(-1e-9);
  });

  it("changes over only when the coin is edge-on", () => {
    expect(facing(Math.PI / 2 - 0.001)).toBeCloseTo(Math.PI / 2 - 0.001);
    expect(facing(Math.PI / 2 + 0.001)).toBeCloseTo(-Math.PI / 2 + 0.001);
  });
});

describe("lingering", () => {
  const share = (shown: (angle: number) => number) => {
    let thin = 0;
    for (let i = 0; i < 1000; i++) if (Math.abs(shown((Math.PI * i) / 1000)) > 1.1) thin++;
    return thin / 1000;
  };

  it("cuts the time a small coin is too thin to read by a third", () => {
    expect(share(lingering)).toBeLessThan((share(facing) * 2) / 3);
  });

  it("never turns back, and still changes over edge-on", () => {
    for (let angle = -1.5; angle < 1.5; angle += 0.01) expect(lingering(angle + 0.01)).toBeGreaterThan(lingering(angle));
    expect(lingering(Math.PI / 2 - 1e-6)).toBeCloseTo(Math.PI / 2, 4);
  });
});
