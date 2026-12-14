// Where the orb is, how big it is and how bright, for a scroll position.
// cx and cy are fractions of the viewport; r is a fraction of its shorter side.
export type Pose = { cx: number; cy: number; r: number; glow: number };
export type PoseName = "field" | "core" | "right" | "left" | "above" | "off";
export type OrbStop = { start: number; end: number; pose: PoseName };

export const POSES: Record<PoseName, Pose> = {
  field: { cx: 0.5, cy: 0.5, r: 1.02, glow: 0.5 },
  core: { cx: 0.5, cy: 0.44, r: 0.2, glow: 1 },
  right: { cx: 1.08, cy: 0.5, r: 0.62, glow: 0.75 },
  left: { cx: -0.08, cy: 0.5, r: 0.62, glow: 0.75 },
  above: { cx: 0.5, cy: 0.5, r: 0.46, glow: 0.7 },
  off: { cx: 0.5, cy: 0.5, r: 0.5, glow: 0 },
};

const OUTSIDE = 1.1;

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

function between(from: PoseName, to: PoseName, t: number): Pose {
  const a = POSES[from];
  const b = POSES[to];
  const crossing = (from === "right" && to === "left") || (from === "left" && to === "right");
  if (!crossing) {
    const s = smooth(t);
    return { cx: lerp(a.cx, b.cx, s), cy: lerp(a.cy, b.cy, s), r: lerp(a.r, b.r, s), glow: lerp(a.glow, b.glow, s) };
  }
  // Text sits between the two sides, so the orb goes out one edge and in through the other.
  const way = from === "right" ? 1 : -1;
  return t < 0.5
    ? { ...a, cx: a.cx + way * OUTSIDE * smooth(t * 2) }
    : { ...b, cx: b.cx - way * OUTSIDE * (1 - smooth(t * 2 - 1)) };
}

export function orbAt(stops: OrbStop[], y: number): Pose {
  if (stops.length === 0) return POSES.off;
  if (y <= stops[0].end) return POSES[stops[0].pose];
  for (let i = 1; i < stops.length; i++) {
    const prev = stops[i - 1];
    const next = stops[i];
    if (y < next.start) return between(prev.pose, next.pose, (y - prev.end) / (next.start - prev.end));
    if (y <= next.end) return POSES[next.pose];
  }
  return POSES[stops[stops.length - 1].pose];
}
