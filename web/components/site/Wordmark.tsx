"use client";

import { useEffect, useRef } from "react";

// The light inside the letters follows the pointer anywhere in the footer. effects.css draws it.
export function Wordmark() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const word = ref.current!;
    const footer = word.closest("footer")!;
    const follow = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const box = word.getBoundingClientRect();
      word.style.setProperty("--light-x", `${event.clientX - box.left}px`);
      word.style.setProperty("--light-y", `${event.clientY - box.top}px`);
    };
    footer.addEventListener("pointermove", follow);
    return () => footer.removeEventListener("pointermove", follow);
  }, []);

  return (
    <span ref={ref} aria-hidden className="fx-wordmark">
      hireox
    </span>
  );
}
