// The blank the picture is struck into: a disc with a raised rim, rounded at both corners. Each face is closed by a
// flat lid level with the rim; the shader looks through the lid at the carved floor below it.

export const THICK = 0.133; // Half the coin's thickness, in radii. Measured on bluorng's coin.
export const FACE = 0.9; // How far out the picture reaches.
const ROUND = 0.028;
const ROUND_STEPS = 4;
const AROUND = 160;
export const FLOATS = 6; // A place and the direction the surface faces there.

type Ring = { r: number; z: number; out: number; up: number };

// Half the coin's outline, from the middle of a face to the middle of its edge.
function outline(): Ring[] {
  const rings: Ring[] = [{ r: 0, z: THICK, out: 0, up: 1 }, { r: FACE, z: THICK, out: 0, up: 1 }];
  for (let i = 0; i <= ROUND_STEPS; i++) {
    const turn = (i / ROUND_STEPS) * (Math.PI / 2);
    const [out, up] = [Math.sin(turn), Math.cos(turn)];
    rings.push({ r: 1 - ROUND + ROUND * out, z: THICK - ROUND + ROUND * up, out, up });
  }
  return rings;
}

export function buildDisc(): { vertices: Float32Array<ArrayBuffer>; indices: Uint16Array<ArrayBuffer> } {
  const half = outline();
  const rings = [...half, ...half.map((ring) => ({ ...ring, z: -ring.z, up: -ring.up })).reverse()];
  const vertices: number[] = [];
  const indices: number[] = [];
  rings.forEach(({ r, z, out, up }, ring) => {
    for (let i = 0; i <= AROUND; i++) {
      const angle = (i / AROUND) * 2 * Math.PI;
      const [x, y] = [Math.cos(angle), Math.sin(angle)];
      vertices.push(x * r, y * r, z, x * out, y * out, up);
      if (ring === rings.length - 1 || i === AROUND) continue;
      const here = ring * (AROUND + 1) + i;
      const next = here + AROUND + 1;
      indices.push(here, next, next + 1, here, next + 1, here + 1);
    }
  });
  return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) };
}
