"use client";

import { useEffect, useRef } from "react";
import { Logo } from "@/components/site/Logo";
import { drag, hold, letGo, seatCoin } from "./stage";

// The logo. The flat coin is in the page from the start; the steel one takes its place, at the same size and facing
// the same way, then starts to turn. A coin that isn't inside a link can be spun by hand.
export function Coin({ className, loose = false }: { className: string; loose?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => seatCoin(ref.current!, loose), [loose]);

  return (
    <span aria-hidden className={`relative block shrink-0 ${className}`}>
      <canvas
        ref={ref}
        className={`peer absolute inset-0 size-full opacity-0 transition-opacity duration-300 data-ready:opacity-100 ${
          loose ? "cursor-grab touch-pan-y rounded-full active:cursor-grabbing" : "pointer-events-none"
        }`}
        {...(loose && { onPointerDown: hold, onPointerMove: drag, onPointerUp: letGo, onPointerCancel: letGo })}
      />
      <Logo large={loose} className="pointer-events-none size-full peer-data-ready:opacity-0 peer-data-ready:delay-300 peer-data-ready:transition-opacity peer-data-ready:duration-0" />
    </span>
  );
}
