import { describe, it, expect } from "vitest";
import { buildDisc, FLOATS, THICK } from "./disc";

const { vertices, indices } = buildDisc();
const at = (i: number) => Array.from(vertices.subarray(i * FLOATS, i * FLOATS + 3));
const facing = (i: number) => Array.from(vertices.subarray(i * FLOATS + 3, i * FLOATS + 6));

describe("the coin's blank", () => {
  it("is one radius across and as thick as bluorng's", () => {
    const places = Array.from({ length: vertices.length / FLOATS }, (_, i) => at(i));
    expect(Math.max(...places.map(([x, y]) => Math.hypot(x, y)))).toBeCloseTo(1);
    expect(Math.max(...places.map(([, , z]) => z))).toBeCloseTo(THICK);
    expect(Math.min(...places.map(([, , z]) => z))).toBeCloseTo(-THICK);
  });

  it("turns every side outwards, or the browser would hide it", () => {
    for (let i = 0; i < indices.length; i += 3) {
      const [a, b, c] = [indices[i], indices[i + 1], indices[i + 2]];
      const [p, q, r] = [at(a), at(b), at(c)];
      const u = q.map((n, k) => n - p[k]);
      const v = r.map((n, k) => n - p[k]);
      const side = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      if (Math.hypot(...side) < 1e-9) continue; // the middle of a face, where the ring has no width
      const normal = facing(b);
      expect(side.reduce((sum, n, k) => sum + n * normal[k], 0)).toBeGreaterThan(0);
    }
  });
});
