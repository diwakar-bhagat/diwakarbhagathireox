// How the coin moves: it stands upright and spins about its own middle, like a coin on a table, seen from slightly
// above. The engraving stays the right way up, and the face, the edge and the other face take turns.

const FROM_ABOVE = 0.16; // radians the viewer looks down by, so the spin has depth

// Towards the lamp, as seen on screen: right, up, towards you. It stays put while the coin turns under it, so the
// shadows sweep over the carving. Low and to the left, so the relief throws long ones.
export const LAMP: [number, number, number] = [-0.58, 0.6, 0.55];

// Turns the coin's directions into the viewer's (right, up, towards), column by column as WebGL wants it.
export function viewOfCoin(angle: number): number[] {
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  const [down, level] = [Math.sin(FROM_ABOVE), Math.cos(FROM_ABOVE)];
  return [
    [cos, sin * down, -sin * level],
    [0, level, down],
    [sin, -cos * down, cos * level],
  ].flat();
}
