import { describe, it, expect } from "vitest";
import { approach, createDrawingShare } from "./frames";

describe("approach", () => {
  it("covers the same ground per second at 30, 60 and 120 Hz", () => {
    const after = (hertz: number) => {
      let value = 0;
      for (let i = 0; i < hertz / 2; i++) value = approach(value, 100, 1000 / hertz, 200);
      return value;
    };
    expect(after(30)).toBeCloseTo(after(60), 6);
    expect(after(120)).toBeCloseTo(after(60), 6);
  });
});

describe("createDrawingShare", () => {
  const run = (frameTime: (share: number) => number, frames = 1000) => {
    const next = createDrawingShare();
    let share = 1;
    for (let i = 0; i < frames; i++) share = next(frameTime(share));
    return share;
  };

  it("draws everything on 60 and 120 Hz screens that keep up", () => {
    expect(run(() => 16.7)).toBe(1);
    expect(run(() => 8.3)).toBe(1);
  });

  it("draws everything on a 30 Hz screen, where drawing less changes nothing", () => {
    expect(run(() => 33.3)).toBe(1);
  });

  it("draws less when the graphics chip is the reason frames are late", () => {
    const share = run((s) => Math.max(16.7, 50 * s));
    expect(share).toBeLessThan(1);
    expect(50 * share).toBeLessThanOrEqual(26);
  });
});
