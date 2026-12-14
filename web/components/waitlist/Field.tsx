import type { ReactNode } from "react";

export const fieldClass =
  "min-h-12 w-full rounded-field border border-field bg-paper-raised px-4 py-3 text-base text-ink aria-invalid:border-danger";

type FieldProps = { id: string; label: string; optional?: boolean; hint?: string; error?: string; children: ReactNode };

export function describedBy(id: string, hint?: string, error?: string) {
  return [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
}

export function FieldError({ id, error }: { id: string; error?: string }) {
  return error ? (
    <p id={`${id}-error`} className="mt-2 text-sm text-danger">
      {error}
    </p>
  ) : null;
}

export function Field({ id, label, optional, hint, error, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {label}
        {optional && <span className="font-normal text-ink-muted"> (optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-ink-muted">
          {hint}
        </p>
      )}
      <div className="mt-2">{children}</div>
      <FieldError id={id} error={error} />
    </div>
  );
}
