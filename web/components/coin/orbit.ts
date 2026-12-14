// How the coin is seen. It spins about its own upright line, so both faces come round, and you look at it from a
// little above with the line tipped sideways: edge-on it crosses the screen at a slant, the way bluorng's coin does.
// The lamp stays put, so the shadows crawl over the carving as the coin turns under it.

const FROM_ABOVE = 0.3;
const TIPPED = -0.16;

// Towards the lamp, as seen on screen: right, up, towards you. Low and to the left, so the relief throws shadows.
export const LAMP: [number, number, number] = [-0.58, 0.6, 0.55];

// Turns the coin's directions into the viewer's (right, up, towards), column by column as WebGL wants it.
export function viewOfCoin(angle: number): number[] {
  const [s, c] = [Math.sin(angle), Math.cos(angle)];
  const [sa, ca] = [Math.sin(FROM_ABOVE), Math.cos(FROM_ABOVE)];
  const [st, ct] = [Math.sin(TIPPED), Math.cos(TIPPED)];
  const place = (x: number, y: number, z: number) => {
    const [across, deep] = [x * c + z * s, z * c - x * s];
    const [up, near] = [y * ca - deep * sa, y * sa + deep * ca];
    return [across * ct - up * st, across * st + up * ct, near];
  };
  return [...place(1, 0, 0), ...place(0, 1, 0), ...place(0, 0, 1)];
}
