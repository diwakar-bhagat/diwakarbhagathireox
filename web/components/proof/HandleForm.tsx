import Form from "next/form";
import { Field, describedBy, fieldClass } from "@/components/waitlist/Field";
import { primaryButton } from "@/components/ui/styles";
import { SOURCES, SOURCE_NAMES, type Source } from "@/lib/proof/types";

type Props = { typed: Partial<Record<Source, string>>; errors: Partial<Record<Source, string>>; empty: boolean };

export function HandleForm({ typed, errors, empty }: Props) {
  const problem =
    Object.keys(errors).length > 0
      ? "Check the marked names and build the report again."
      : empty
        ? "Enter at least one username."
        : undefined;
  return (
    <Form action="/proof" aria-label="Your profiles" className="flex flex-col gap-6">
      <p className="text-ink-muted">
        Type your username or paste the link to your profile. For Stack Overflow, use the number in the link.
      </p>
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        {SOURCES.map((source) => (
          <Field key={source} id={source} label={SOURCE_NAMES[source]} error={errors[source]}>
            <input
              id={source}
              name={source}
              defaultValue={typed[source]}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={errors[source] ? true : undefined}
              aria-describedby={describedBy(source, undefined, errors[source])}
              className={fieldClass}
            />
          </Field>
        ))}
      </div>
      {problem && (
        <p role="alert" className="text-sm text-danger">
          {problem}
        </p>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <button type="submit" className={primaryButton}>
          Build my report
        </button>
        <p className="text-sm text-ink-muted">Fill in the ones you use. hireox reads only what is public and needs no password.</p>
      </div>
    </Form>
  );
}
