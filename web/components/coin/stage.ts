import type { PointerEvent } from "react";
import { COIN_FILL } from "@/components/site/Logo";
import { isPaused, onPausedChange } from "@/lib/motion";
import { dragBy, lingering, release, restingSpin, turn, type Spin, type Touch } from "@/lib/spin";
import { driftOfCoin } from "./orbit";
import { createCoinRenderer, HEAD, WHOLE, type CoinRenderer } from "./renderer";

// With motion off the coin holds this angle, where its edge and the figure both show.
const STILL_ANGLE = -0.9;
const LONGEST_STEP_S = 0.1;
const SET_OFF_S = 1.2;

// A loose coin is big enough to read at any angle, and has to follow the finger exactly.
type Seat = { loose: boolean; canvas: HTMLCanvasElement; pen: CanvasRenderingContext2D; visible: boolean };

// Every coin on the page is the same coin: one angle, one WebGL context, one loop.
const seats = new Map<Element, Seat>();
let coin: CoinRenderer | null = null;
let loading: Promise<void> | null = null;
let spin: Spin = restingSpin();
let held: Touch[] | null = null;
// 0 while the coin sits in the middle, where the flat one was, 1 once it travels its whole oval.
let travel = 0;
let frame = 0;
let last = 0;

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)");
const isStill = () => isPaused() || reduced().matches;

function paint(): void {
  for (const seat of seats.values()) {
    if (!seat.visible || !coin) continue;
    if (seat.loose) {
      coin.drawInto(seat.pen, spin.angle, WHOLE);
      // The small coins sit beside text, so only this one travels. The drift is in radiuses, a transform in widths.
      const eased = travel * travel * (3 - 2 * travel);
      const [right, up] = driftOfCoin(spin.angle).map((way) => way * eased * 50 * COIN_FILL);
      seat.canvas.style.transform = `translate(${right}%, ${-up}%)`;
    } else coin.drawInto(seat.pen, lingering(spin.angle), HEAD);
    seat.canvas.dataset.ready = "";
  }
}

function loop(now: number): void {
  const seconds = Math.max(0, Math.min((now - last) / 1000, LONGEST_STEP_S));
  last = now;
  travel = Math.min(1, travel + seconds / SET_OFF_S);
  if (!held) spin = turn(spin, seconds);
  paint();
  frame = requestAnimationFrame(loop);
}

function update(): void {
  cancelAnimationFrame(frame);
  if (!coin || document.hidden || ![...seats.values()].some((seat) => seat.visible)) return;
  if (isStill()) {
    if (reduced().matches && spin.angle === 0) spin = { ...spin, angle: STILL_ANGLE };
    return paint();
  }
  last = performance.now();
  frame = requestAnimationFrame(loop);
}

// Pixels as they are in the file: the volume's are directions and heights, not colours. Flipped so that up in the
// picture is up for WebGL.
async function picture(file: URL): Promise<ImageBitmap> {
  const response = await fetch(file);
  if (!response.ok) throw new Error(`${file.pathname}: HTTP ${response.status}`);
  return createImageBitmap(await response.blob(), {
    imageOrientation: "flipY",
    colorSpaceConversion: "none",
    premultiplyAlpha: "none",
  });
}

async function load(): Promise<void> {
  const [studio, volume, lines] = await Promise.all([
    picture(new URL("./studio.webp", import.meta.url)),
    picture(new URL("./volume.webp", import.meta.url)),
    picture(new URL("./lines.webp", import.meta.url)),
  ]);
  coin = createCoinRenderer({ studio, volume, lines }, COIN_FILL);
  update();
}

// Takes a canvas, keeps the coin turning in it while it is on screen, and returns how to let it go.
export function seatCoin(canvas: HTMLCanvasElement, loose: boolean): () => void {
  const pen = canvas.getContext("2d");
  if (!pen) return () => {}; // The flat logo underneath stays.
  const seat: Seat = { loose, canvas, pen, visible: false };
  seats.set(canvas, seat);

  const resize = new ResizeObserver(() => {
    const pixels = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio, 3));
    if (!pixels || canvas.width === pixels) return;
    canvas.width = canvas.height = pixels;
    paint();
  });
  const watch = new IntersectionObserver(([entry]) => {
    seat.visible = entry.isIntersecting;
    update();
  });
  const motion = reduced();
  resize.observe(canvas);
  watch.observe(canvas);
  const stopListening = onPausedChange(update);
  document.addEventListener("visibilitychange", update);
  motion.addEventListener("change", update);
  // The flat logo is already on screen, so a failed download only means it doesn't turn.
  loading ??= load().catch((error: unknown) => console.error("The coin stays flat:", error));

  return () => {
    seats.delete(canvas);
    resize.disconnect();
    watch.disconnect();
    stopListening();
    document.removeEventListener("visibilitychange", update);
    motion.removeEventListener("change", update);
    update();
  };
}

const radiusOf = (canvas: HTMLElement) => (canvas.clientWidth / 2) * COIN_FILL;

export function hold(event: PointerEvent<HTMLCanvasElement>): void {
  if (held || !event.isPrimary || event.button !== 0) return;
  event.currentTarget.setPointerCapture(event.pointerId);
  held = [{ x: event.clientX, at: event.timeStamp }];
}

export function drag(event: PointerEvent<HTMLCanvasElement>): void {
  if (!held || !event.isPrimary) return;
  spin = dragBy(spin, event.clientX - held.at(-1)!.x, radiusOf(event.currentTarget));
  held = [...held.slice(-8), { x: event.clientX, at: event.timeStamp }];
  if (isStill()) paint();
}

export function letGo(event: PointerEvent<HTMLCanvasElement>): void {
  if (!held || !event.isPrimary) return;
  spin = release(spin, held, event.timeStamp, radiusOf(event.currentTarget));
  held = null;
}
