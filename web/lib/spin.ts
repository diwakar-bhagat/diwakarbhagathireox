// The coin's turning, as plain numbers. Time goes in as seconds, so a 30 Hz and a 120 Hz screen show the same coin.

export const CRUISE = (2 * Math.PI) / 16;
const SETTLE_PER_SECOND = 1.4;
const FASTEST = 14;
const FLICK_WINDOW_MS = 80;

export type Spin = { angle: number; speed: number; direction: 1 | -1 };

export const restingSpin = (): Spin => ({ angle: 0, speed: 0, direction: 1 });

// The speed eases towards cruising. Solved exactly rather than stepped, so the frame rate can't change the result.
export function turn(spin: Spin, seconds: number): Spin {
  const cruise = CRUISE * spin.direction;
  const left = Math.exp(-SETTLE_PER_SECOND * seconds);
  const extra = spin.speed - cruise;
  return {
    angle: spin.angle + cruise * seconds + (extra * (1 - left)) / SETTLE_PER_SECOND,
    speed: cruise + extra * left,
    direction: spin.direction,
  };
}

// The near face of the coin moves exactly as far as the finger does.
export const dragBy = (spin: Spin, pixels: number, radius: number): Spin => ({ ...spin, angle: spin.angle + pixels / radius });

export type Touch = { x: number; at: number };

// Let go and the coin keeps the finger's speed, then settles back, turning the way it was thrown.
export function release(spin: Spin, touches: Touch[], at: number, radius: number): Spin {
  const recent = touches.filter((touch) => at - touch.at <= FLICK_WINDOW_MS);
  const first = recent[0];
  const last = recent.at(-1);
  if (!first || !last || last.at === first.at) return { ...spin, speed: 0 };
  const thrown = (1000 * (last.x - first.x)) / (last.at - first.at) / radius;
  const speed = Math.max(-FASTEST, Math.min(FASTEST, thrown));
  return { ...spin, speed, direction: speed < 0 ? -1 : speed > 0 ? 1 : spin.direction };
}

// ha reads backwards from behind. The coin is only ever drawn within a quarter turn of facing you: at the instant it is
// edge-on and the letter can't be seen, the far face takes over as the near one.
export function facing(angle: number): number {
  const half = Math.PI;
  return angle - half * Math.round(angle / half);
}

const LINGER = 0.6;

// For coins a few millimetres wide: slower while the letter faces you, quicker while the coin is a thin line.
export const lingering = (angle: number): number => facing(angle) - (LINGER / 2) * Math.sin(2 * angle);
