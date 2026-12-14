import { useSyncExternalStore } from "react";

// One switch for everything on the site that moves by itself: the orb, the coins and the moving logos.
let paused = false;
const listeners = new Set<() => void>();

export const isPaused = () => paused;

export function togglePaused(): void {
  paused = !paused;
  listeners.forEach((tell) => tell());
}

export function onPausedChange(tell: () => void): () => void {
  listeners.add(tell);
  return () => listeners.delete(tell);
}

export const usePaused = () => useSyncExternalStore(onPausedChange, isPaused, () => false);
