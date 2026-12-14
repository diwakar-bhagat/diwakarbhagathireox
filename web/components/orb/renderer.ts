import type { Pose } from "@/lib/orb";
import { createProgram } from "@/lib/webgl";
import { FRAGMENT, VERTEX } from "./shaders";

const RADIUS = 2;
const HALF_FOV = (35 * Math.PI) / 360;
const GOLDEN = Math.PI * (1 + Math.sqrt(5));

export type OrbRenderer = {
  resize(width: number, height: number, pixelRatio: number): void;
  draw(pose: Pose, time: number): void;
  setShare(share: number): void;
  dispose(): void;
};

const hash = (n: number) => {
  const v = 43758.5453 * Math.sin(n);
  return v - Math.floor(v);
};

// x, y, z, size per point. The order is shuffled so drawing the first half still covers the sphere.
function buildPoints(count: number): Float32Array {
  const data = new Float32Array(count * 4);
  const stride = 7919;
  for (let i = 0; i < count; i++) {
    const e = (i * stride) % count;
    const polar = Math.acos(1 - (e / count) * 2);
    const r = RADIUS + (hash(12.9898 * e) - 0.5) * 0.06;
    const size = hash(39.346 * e + 4.1);
    data[i * 4] = r * Math.sin(polar) * Math.cos(GOLDEN * e);
    data[i * 4 + 1] = r * Math.sin(polar) * Math.sin(GOLDEN * e);
    data[i * 4 + 2] = r * Math.cos(polar);
    data[i * 4 + 3] = size < 0.15 ? 2.2 + 6 * size : 0.85 + 0.4 * size;
  }
  return data;
}

// Plain WebGL rather than three.js: one draw call doesn't justify 500 KB of library.
export function createOrbRenderer(
  canvas: HTMLCanvasElement,
  count: number,
  color: [number, number, number],
): OrbRenderer | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: true, powerPreference: "high-performance" });
  if (!gl) return null;

  const program = createProgram(gl, VERTEX, FRAGMENT);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, buildPoints(count), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  const size = gl.getAttribLocation(program, "aSize");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 16, 0);
  gl.enableVertexAttribArray(size);
  gl.vertexAttribPointer(size, 1, gl.FLOAT, false, 16, 12);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    time: uniform("uTime"),
    pointSize: uniform("uPointSize"),
    camera: uniform("uCamera"),
    lens: uniform("uLens"),
    depth: uniform("uDepth"),
    depthFade: uniform("uDepthFade"),
    glow: uniform("uGlow"),
  };
  gl.uniform3f(uniform("uColor"), ...color);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 0);

  let width = 1;
  let height = 1;
  let ratio = 1;
  let drawn = count;

  return {
    resize(w, h, pixelRatio) {
      width = w;
      height = h;
      ratio = pixelRatio;
      canvas.width = Math.round(w * pixelRatio);
      canvas.height = Math.round(h * pixelRatio);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(pose, time) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (pose.glow < 0.003) return;
      const focal = height / 2 / Math.tan(HALF_FOV);
      const distance = (RADIUS * focal) / (pose.r * Math.min(width, height));
      const perPixel = distance / focal;
      const near = Math.max(0.1, distance - 2.5 * RADIUS - 1.2);
      const far = distance + 2.5 * RADIUS + 2;

      gl.uniform1f(u.time, time);
      gl.uniform1f(u.pointSize, 14 * ratio);
      gl.uniform3f(u.camera, -(pose.cx - 0.5) * width * perPixel, (pose.cy - 0.5) * height * perPixel, distance);
      gl.uniform2f(u.lens, (2 * focal) / width, (2 * focal) / height);
      gl.uniform2f(u.depth, near, far);
      gl.uniform2f(u.depthFade, near, far);
      gl.uniform1f(u.glow, 0.95 * pose.glow);
      gl.drawArrays(gl.POINTS, 0, drawn);
    },
    setShare(share) {
      drawn = Math.max(1, Math.floor(count * share));
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
