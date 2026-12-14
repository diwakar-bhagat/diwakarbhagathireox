"use client";

import { Pause, Play } from "lucide-react";
import { togglePaused, usePaused } from "@/lib/motion";

// Stops the coin, the orb and the moving logos at once. Hidden when the visitor's device already asks for no motion.
export function MotionToggle() {
  const paused = usePaused();
  const Icon = paused ? Play : Pause;
  return (
    <button
      type="button"
      onClick={togglePaused}
      className="fx-press inline-flex min-h-11 items-center gap-2 text-sm text-ink-muted hover:text-ink motion-reduce:hidden"
    >
      <Icon aria-hidden size={14} />
      {paused ? "Play motion" : "Pause motion"}
    </button>
  );
}
