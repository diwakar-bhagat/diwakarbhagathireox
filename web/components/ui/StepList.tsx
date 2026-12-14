type Step = { title: string; body: string };
type Props = { steps: readonly Step[]; current: number; onPick: (step: number) => void; label: string };

export function StepList({ steps, current, onPick, label }: Props) {
  return (
    <ol aria-label={label} className="flex flex-col gap-1">
      {steps.map((step, i) => (
        <li key={step.title}>
          <button
            type="button"
            aria-current={i === current ? "step" : undefined}
            onClick={() => onPick(i)}
            className="fx-press w-full rounded-card border border-transparent p-4 text-left hover:border-rule aria-[current=step]:border-rule aria-[current=step]:bg-paper-raised"
          >
            <span className={`block font-semibold tracking-tight text-xl ${i === current ? "text-ink" : "text-ink-muted"}`}>{step.title}</span>
            <span className="mt-1.5 block text-sm leading-relaxed text-ink-muted">{step.body}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}
