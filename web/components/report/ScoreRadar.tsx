const CENTER = 100;
const REACH = 78;
const RINGS = [0.25, 0.5, 0.75, 1];

type Props = { scores: { label: string; value: number }[] };

function point(i: number, count: number, share: number): string {
  const angle = (i / count) * 2 * Math.PI - Math.PI / 2;
  return `${(CENTER + Math.cos(angle) * REACH * share).toFixed(1)},${(CENTER + Math.sin(angle) * REACH * share).toFixed(1)}`;
}

// Hidden from screen readers: the same numbers are in the list beside it.
export function ScoreRadar({ scores }: Props) {
  const ring = (share: number) => scores.map((_, i) => point(i, scores.length, share)).join(" ");
  return (
    <svg viewBox="0 0 200 200" aria-hidden className="h-auto w-full max-w-60">
      {RINGS.map((share) => (
        <polygon key={share} points={ring(share)} className="fill-none stroke-rule" />
      ))}
      {scores.map((s, i) => {
        const [x, y] = point(i, scores.length, 1).split(",");
        return <line key={s.label} x1={CENTER} y1={CENTER} x2={x} y2={y} className="stroke-rule" />;
      })}
      <polygon
        points={scores.map((s, i) => point(i, scores.length, s.value / 10)).join(" ")}
        className="fill-ink/15 stroke-ink"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  );
}
