const bar = "rounded-field bg-card-lit motion-safe:animate-pulse";

export function ReportSkeleton({ label }: { label: string }) {
  return (
    <div className="flex flex-col gap-3">
      <p role="status" className="pb-1 text-sm text-ink-muted">
        {label}
      </p>
      {[2, 3, 2].map((rows, i) => (
        <div key={i} aria-hidden className="rounded-card border border-rule bg-paper-raised p-5 md:p-6">
          <div className={`${bar} h-6 w-1/2`} />
          {Array.from({ length: rows }, (_, row) => (
            <div key={row} className={`${bar} mt-4 h-4 w-5/6`} />
          ))}
        </div>
      ))}
    </div>
  );
}
