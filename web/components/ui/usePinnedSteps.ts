import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

// Must match the `pinned:` variant in app/globals.css.
const PINNED = "(min-width: 1024px) and (min-height: 640px)";

type PinnedSteps = { ref: RefObject<HTMLElement | null>; step: number; goTo: (step: number) => void };

// On large screens scroll position picks the step; elsewhere only a press does.
export function usePinnedSteps(count: number): PinnedSteps {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const pinned = window.matchMedia(PINNED);
    const update = () => {
      const act = ref.current;
      if (!act || !pinned.matches) return;
      const box = act.getBoundingClientRect();
      const travelled = -box.top / (box.height - window.innerHeight);
      setStep(Math.min(count - 1, Math.max(0, Math.floor(travelled * count))));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [count]);

  const goTo = useCallback(
    (next: number) => {
      const act = ref.current;
      if (!act || !window.matchMedia(PINNED).matches) return setStep(next);
      const top = act.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + ((next + 0.5) / count) * (act.offsetHeight - window.innerHeight) });
    },
    [count],
  );

  return { ref, step, goTo };
}
