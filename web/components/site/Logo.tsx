// The Hindi letter ha, first letter of the name, written with one round pen: the line along the top, the stem
// and its bowl, then the hook and tail. tools/coin/coin.py cuts these strokes out of the steel coin, and
// app/icon.svg and the legacy client's image.png show them too.
export const LOGO_STROKES = [
  "M4.5 8.4C15 7.3 28 6.8 39.5 6",
  "M30 7C30.4 9.4 30.4 11.8 30 14C26 13.6 22 13.6 18.6 14.2C11 15.6 11 22 18 23.2",
  "M30.4 29.6C33.4 24.6 28.6 22 23 22.6C8.6 24 8 40.4 23 40.2C28.4 40 32.6 38 36.5 34.6",
];

// Where the coin sits around the letter, and the width of the pen that cuts it.
export const COIN = { cx: 22, cy: 23, r: 30, pen: 5 };

// How much of its box the coin fills. The rest is room for the near edge to swing towards you (components/coin).
export const COIN_FILL = 0.92;

const half = COIN.r / COIN_FILL;
const VIEW_BOX = [COIN.cx - half, COIN.cy - half, 2 * half, 2 * half].map((n) => n.toFixed(2)).join(" ");

type LogoProps = { className?: string; size?: number; metal?: string; hole?: string };

// The coin seen straight on. It is also what shows before the turning coin loads, or where WebGL is missing.
export function Logo({ className, size, metal = "var(--color-steel)", hole = "var(--color-paper)" }: LogoProps) {
  return (
    <svg aria-hidden viewBox={VIEW_BOX} width={size} height={size} className={className}>
      <circle cx={COIN.cx} cy={COIN.cy} r={COIN.r} fill={metal} />
      <g fill="none" stroke={hole} strokeWidth={COIN.pen} strokeLinecap="round" strokeLinejoin="round">
        {LOGO_STROKES.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}
