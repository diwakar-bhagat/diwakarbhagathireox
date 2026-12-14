"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { approach, createDrawingShare } from "@/lib/frames";
import { isPaused, onPausedChange, togglePaused, usePaused } from "@/lib/motion";
import { orbAt, type OrbStop, type Pose, type PoseName } from "@/lib/orb";
import { createOrbRenderer } from "./renderer";

const FOLLOW_MS = 200;
const CHANGED_SIDES = 1.5;

// Any element with data-orb="<pose>" holds that pose while it fills the screen.
function readStops(): OrbStop[] {
  const half = window.innerHeight / 2;
  return Array.from(document.querySelectorAll<HTMLElement>("[data-orb]")).map((el) => {
    const box = el.getBoundingClientRect();
    const top = box.top + window.scrollY;
    const middle = top + box.height / 2;
    return {
      pose: el.dataset.orb as PoseName,
      start: Math.min(top + half, middle),
      end: Math.max(top + box.height - half, middle),
    };
  });
}

export function Orb() {
  const ref = useRef<HTMLCanvasElement>(null);
  const paused = usePaused();
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const canvas = ref.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.innerWidth < 768;
    const renderer = createOrbRenderer(canvas, small ? 26000 : 90000, [1, 1, 1]);
    if (!renderer) return;

    let stops: OrbStop[] = [];
    let pose: Pose | null = null;
    let frame = 0;
    let time = 0;
    let last = 0;
    let size = "";
    const share = createDrawingShare();

    const target = () => orbAt(stops, window.scrollY + window.innerHeight / 2);

    const loop = (now: number) => {
      const elapsed = Math.max(0, Math.min(now - last, 100));
      last = now;
      time += elapsed / 1000;
      renderer.setShare(share(elapsed));
      const to = target();
      pose = pose
        ? {
            cx: Math.abs(to.cx - pose.cx) > CHANGED_SIDES ? to.cx : approach(pose.cx, to.cx, elapsed, FOLLOW_MS),
            cy: approach(pose.cy, to.cy, elapsed, FOLLOW_MS),
            r: approach(pose.r, to.r, elapsed, FOLLOW_MS),
            glow: approach(pose.glow, to.glow, elapsed, FOLLOW_MS),
          }
        : to;
      renderer.draw(pose, time);
      frame = requestAnimationFrame(loop);
    };

    const isStill = () => still.matches || isPaused();
    const drawStill = () => {
      if (isStill()) renderer.draw(target(), time || 4);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (document.hidden) return;
      if (isStill()) return drawStill();
      pose = null;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };

    const measure = () => {
      const next = `${canvas.clientWidth} ${canvas.clientHeight} ${window.devicePixelRatio}`;
      // Resizing clears the canvas, and this also runs whenever the page below grows.
      if (next !== size) renderer.resize(canvas.clientWidth, canvas.clientHeight, Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
      size = next;
      stops = readStops();
      drawStill();
    };

    const stop = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
    };

    const sizes = new ResizeObserver(measure);
    sizes.observe(document.body);
    sizes.observe(canvas);
    measure();
    start();
    setDrawn(true);
    const stopListening = onPausedChange(start);
    window.addEventListener("scroll", drawStill, { passive: true });
    document.addEventListener("visibilitychange", start);
    still.addEventListener("change", start);
    canvas.addEventListener("webglcontextlost", stop);

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      stopListening();
      window.removeEventListener("scroll", drawStill);
      document.removeEventListener("visibilitychange", start);
      still.removeEventListener("change", start);
      canvas.removeEventListener("webglcontextlost", stop);
      renderer.dispose();
    };
  }, []);

  return (
    <>
      <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-x-0 top-0 h-lvh w-full" />
      {drawn && (
        // It stays in the first screen, so it never covers the report's numbers. The same switch is in the footer.
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-svh motion-reduce:hidden">
          <button
            type="button"
            onClick={togglePaused}
            aria-label={paused ? "Play background motion" : "Pause background motion"}
            className="fx-press pointer-events-auto absolute bottom-4 right-4 grid size-11 place-items-center rounded-full border border-rule bg-panel text-ink-muted hover:text-ink"
          >
            {paused ? <Play aria-hidden size={16} /> : <Pause aria-hidden size={16} />}
          </button>
        </div>
      )}
    </>
  );
}
