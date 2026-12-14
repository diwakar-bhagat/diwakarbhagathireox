type Props = { as?: "h1" | "h2"; id?: string; first: string; second: string; size: "title" | "statement"; className?: string };

const SIZE = { title: "text-title", statement: "text-statement" };

// The house heading: what happens in ink, the rest muted.
export function TwoToneHeading({ as: Heading = "h2", id, first, second, size, className = "" }: Props) {
  return (
    <Heading id={id} className={`${SIZE[size]} ${className}`}>
      {first} <span className="block text-ink-muted">{second}</span>
    </Heading>
  );
}
