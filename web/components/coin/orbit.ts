// How the coin moves, measured on bluorng's hero coin: 379 filmed frames and the camera of each one. The coin leans
// nearly as much as the viewer looks down and the viewer goes round it. So on screen it tumbles: it faces you, rolls on
// to its side, thins to its edge and comes up again, while its middle travels round a small oval.

type Vector = [number, number, number];

const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vector, b: Vector): Vector => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vector): Vector => a.map((n) => n / Math.hypot(...a)) as Vector;

const UP: Vector = [0, 1, 0];
const FROM_ABOVE = 0.8213; // radians between straight up and the viewer

// The coin's own right, up and outward directions. The figure stands upright at the moment it faces you.
const OUT = unit([0.449, 0.7026, -0.5521]);
const RIGHT = unit(cross(UP, OUT));
const TOP = cross(OUT, RIGHT);
const FACE_ON = Math.atan2(OUT[0], OUT[2]);

// Towards the lamp, as seen on screen: right, up, towards you. It stays put while the coin tumbles under it, so the
// shadows sweep over the carving. Low and to the left, so the relief throws long ones.
export const LAMP: Vector = [-0.58, 0.6, 0.55];

// Turns the coin's directions into the viewer's (right, up, towards), column by column as WebGL wants it.
export function viewOfCoin(angle: number): number[] {
  const round = FACE_ON - angle;
  const towards: Vector = [Math.sin(FROM_ABOVE) * Math.sin(round), Math.cos(FROM_ABOVE), Math.sin(FROM_ABOVE) * Math.cos(round)];
  const right = unit(cross(UP, towards));
  const up = cross(towards, right);
  return [RIGHT, TOP, OUT].flatMap((axis) => [dot(right, axis), dot(up, axis), dot(towards, axis)]);
}

const DRIFT = 0.27;
const DRIFT_LEAD = 0.13;

// Where the coin's middle is on its oval, in radiuses: right and up. Flatter than it is wide, because you look down on it.
export function driftOfCoin(angle: number): [number, number] {
  return [DRIFT * Math.cos(angle + DRIFT_LEAD), DRIFT * Math.cos(FROM_ABOVE) * Math.sin(angle + DRIFT_LEAD)];
}
