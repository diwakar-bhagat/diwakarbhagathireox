import { STRIDE, type CoinMesh } from "./mesh";
import { FRAGMENT, VERTEX } from "./shaders";
import { createProgram } from "@/lib/webgl";

const LEAN = 0.3;

export type CoinRenderer = {
  // Puts the coin at this angle into the middle of another canvas, sharp at that canvas's own size.
  drawInto(target: CanvasRenderingContext2D, angle: number): void;
};

// Turning by `angle` about the leaning axis, column by column as WebGL wants it.
export function turnMatrix(angle: number): number[] {
  const [x, y] = [Math.sin(LEAN), Math.cos(LEAN)];
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const t = 1 - c;
  return [t * x * x + c, t * x * y, -s * y, t * x * y, t * y * y + c, s * x, s * y, -s * x, c];
}

// Plain WebGL, like the orb: one mesh of 70 KB doesn't justify a 3D library.
export function createCoinRenderer(mesh: CoinMesh, fill: number, steel: [number, number, number]): CoinRenderer | null {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { antialias: true, alpha: true });
  if (!gl) return null;
  const program = createProgram(gl, VERTEX, FRAGMENT);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
  const attribute = (name: string, size: number, type: number, offset: number) => {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, type, true, STRIDE, offset);
  };
  attribute("position", 3, gl.SHORT, 0);
  attribute("open", 1, gl.UNSIGNED_BYTE, 6);
  attribute("normal", 3, gl.BYTE, 8);

  const turn = gl.getUniformLocation(program, "uTurn");
  gl.uniform1f(gl.getUniformLocation(program, "uFill"), fill);
  gl.uniform3f(gl.getUniformLocation(program, "uSteel"), ...steel);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);

  canvas.width = canvas.height = 1;
  return {
    drawInto(target, angle) {
      const pixels = target.canvas.width;
      // Only ever grows: coins of two sizes share this canvas, and changing its size costs a frame.
      if (canvas.width < pixels) canvas.width = canvas.height = pixels;
      gl.viewport(0, 0, pixels, pixels);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(turn, false, turnMatrix(angle));
      gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0);
      target.clearRect(0, 0, pixels, pixels);
      target.drawImage(canvas, 0, canvas.height - pixels, pixels, pixels, 0, 0, pixels, pixels);
    },
  };
}
