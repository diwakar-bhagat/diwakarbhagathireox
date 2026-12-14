// Moves a value towards another by the same amount per second on every screen. `settle` is the time to cover 63% of it.
export const approach = (from: number, to: number, elapsedMs: number, settleMs: number): number =>
  from + (to - from) * (1 - Math.exp(-elapsedMs / settleMs));

const SLOW_MS = 26;
const SAMPLE = 40;
const STEP = 0.6;
const LEAST = 0.2;
const HELPED = 0.9;

// Decides how much to draw. Frames 33 ms apart mean either a weak graphics chip or a 30 Hz screen (a phone saving
// battery). Drawing less only helps the first, so a cut that doesn't shorten the frames is taken back for good.
export function createDrawingShare(): (elapsedMs: number) => number {
  let share = 1;
  let spent = 0;
  let frames = 0;
  let before: { share: number; average: number } | null = null;
  let decided = false;

  return (elapsedMs) => {
    if (decided) return share;
    spent += elapsedMs;
    if (++frames < SAMPLE) return share;
    const average = spent / frames;
    spent = 0;
    frames = 0;
    if (before && average > before.average * HELPED) {
      share = before.share;
      decided = true;
    } else if (average > SLOW_MS && share * STEP > LEAST) {
      before = { share, average };
      share *= STEP;
    } else {
      before = null;
    }
    return share;
  };
}
