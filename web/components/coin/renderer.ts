import { createProgram } from "@/lib/webgl";
import { buildDisc, FLOATS } from "./disc";
import { LAMP, viewOfCoin } from "./orbit";
import { FRAGMENT, VERTEX } from "./shaders";

// Which part of the picture is struck into the coin (its middle and half its width, -1 to 1 with y up), how much light
// the steel has of its own so that it stays clear of the black page, and how far the lines behind the figure are
// smoothed away, 0 to 1.
export type Strike = { crop: [number, number, number]; lift: number; hush: number };

// The whole figure, and for coins a few millimetres wide only the head, as on real small change.
export const WHOLE: Strike = { crop: [0, 0, 0.92], lift: 0.1, hush: 0 };
export const HEAD: Strike = { crop: [-0.04, 0.25, 0.3], lift: 0.28, hush: 0.85 };

export type Pictures = { studio: ImageBitmap; volume: ImageBitmap; lines: ImageBitmap };

export type CoinRenderer = {
  // Puts the coin at this angle into the middle of another canvas, sharp at that canvas's own size.
  drawInto(target: CanvasRenderingContext2D, angle: number, strike: Strike): void;
};

// The engraving is finer than a screen's dots, so the coin is drawn larger and shrunk. Never past this many pixels:
// each one costs about fifty looks at the pictures.
const LARGEST = 640;

// Plain WebGL, like the orb: one disc doesn't justify a 3D library.
export function createCoinRenderer(pictures: Pictures, fill: number): CoinRenderer | null {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { antialias: true, alpha: true });
  if (!gl) return null;
  const program = createProgram(gl, VERTEX, FRAGMENT);
  const { vertices, indices } = buildDisc();

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  ["position", "normal"].forEach((name, i) => {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 3, gl.FLOAT, false, FLOATS * 4, i * 12);
  });

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const texture = (unit: number, name: string, picture: ImageBitmap) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    // Smaller copies of the picture, so fine lines turn grey on a small coin instead of flickering.
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    gl.uniform1i(uniform(name), unit);
  };
  texture(0, "uStudio", pictures.studio);
  texture(1, "uVolume", pictures.volume);
  texture(2, "uLines", pictures.lines);

  const [view, crop, lift, hush, pixel] = ["uView", "uCrop", "uLift", "uHush", "uPixel"].map(uniform);
  const far = Math.hypot(...LAMP);
  gl.uniform3f(uniform("uLamp"), LAMP[0] / far, LAMP[1] / far, LAMP[2] / far);
  gl.uniform1f(uniform("uFill"), fill);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);
  canvas.width = canvas.height = 1;

  return {
    drawInto(target, angle, strike) {
      const pixels = target.canvas.width;
      // Only ever grows: coins of two sizes share this canvas, and changing its size costs a frame.
      const drawn = Math.max(pixels, Math.min(2 * pixels, LARGEST));
      if (canvas.width < drawn) canvas.width = canvas.height = drawn;
      gl.viewport(0, 0, drawn, drawn);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(view, false, viewOfCoin(angle));
      gl.uniform3f(crop, ...strike.crop);
      gl.uniform1f(lift, strike.lift);
      gl.uniform1f(hush, strike.hush);
      gl.uniform1f(pixel, 1 / (drawn * fill));
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      target.clearRect(0, 0, pixels, pixels);
      target.imageSmoothingQuality = "high";
      target.drawImage(canvas, 0, canvas.height - drawn, drawn, drawn, 0, 0, pixels, pixels);
    },
  };
}
