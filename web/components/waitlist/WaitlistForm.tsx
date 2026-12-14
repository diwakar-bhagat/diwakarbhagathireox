"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { primaryButton } from "@/components/ui/styles";
import {
  EMPTY_REQUEST,
  checkRequest,
  joinWaitlist,
  type WaitlistErrors,
  type WaitlistField,
  type WaitlistRequest,
} from "@/lib/waitlist";
import { Field, FieldError, describedBy, fieldClass } from "./Field";

const TIMINGS = [
  { value: "now", label: "Now" },
  { value: "february", label: "February is fine" },
] as const;
const USE_CASE_HINT = "For example: remind patients the day before an appointment.";

type Status = "editing" | "sending" | "failed" | "joined";

export function WaitlistForm() {
  const [values, setValues] = useState<WaitlistRequest>(EMPTY_REQUEST);
  const [errors, setErrors] = useState<WaitlistErrors>({});
  const [status, setStatus] = useState<Status>("editing");
  const form = useRef<HTMLFormElement>(null);
  const joined = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (status === "joined") joined.current?.focus();
  }, [status]);

  function change(field: WaitlistField, value: string) {
    const next = { ...values, [field]: value } as WaitlistRequest;
    setValues(next);
    // While typing, an error can clear but a new one never appears.
    if (errors[field] && !checkRequest(next).errors[field]) setErrors({ ...errors, [field]: undefined });
  }

  function check(field: WaitlistField) {
    if (values[field]) setErrors({ ...errors, [field]: checkRequest(values).errors[field] });
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (status === "sending") return;
    const { errors: found, request } = checkRequest(values);
    setErrors(found);
    if (!request) {
      const first = Object.keys(found)[0];
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      await joinWaitlist(request);
      setStatus("joined");
    } catch (error) {
      console.error("joining the call waitlist failed", error);
      setStatus("failed");
    }
  }

  const input = (field: Exclude<WaitlistField, "timing">, hint?: string) => ({
    id: `waitlist-${field}`,
    name: field,
    value: values[field],
    className: fieldClass,
    onChange: (event: { target: { value: string } }) => change(field, event.target.value),
    onBlur: () => check(field),
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": describedBy(`waitlist-${field}`, hint, errors[field]),
  });

  if (status === "joined") {
    return (
      <div className="border-y border-rule py-10">
        <h2 ref={joined} tabIndex={-1} className="text-statement outline-none">
          You&apos;re on the list.
        </h2>
        <p className="mt-3 wrap-anywhere text-ink-muted">We&apos;ll write back to {values.email.trim()}.</p>
      </div>
    );
  }

  return (
    <form ref={form} onSubmit={onSubmit} noValidate aria-label="Early access" className="flex flex-col gap-7">
      <Field id="waitlist-email" label="Work email" error={errors.email}>
        <input type="email" autoComplete="email" {...input("email")} />
      </Field>
      <Field id="waitlist-company" label="Company" error={errors.company}>
        <input type="text" autoComplete="organization" {...input("company")} />
      </Field>
      <Field
        id="waitlist-useCase"
        label="Who do you need to call, and why?"
        hint={USE_CASE_HINT}
        error={errors.useCase}
      >
        <textarea rows={4} {...input("useCase", USE_CASE_HINT)} />
      </Field>
      <Field id="waitlist-countries" label="Countries you call" optional error={errors.countries}>
        <input type="text" {...input("countries")} />
      </Field>
      <fieldset aria-describedby={errors.timing && "waitlist-timing-error"}>
        <legend className="font-medium">When do you need it?</legend>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          {TIMINGS.map(({ value, label }) => (
            <label
              key={value}
              className="flex min-h-12 flex-1 cursor-pointer items-center gap-3 rounded-field border border-field px-4 has-checked:border-ink has-checked:bg-paper-raised"
            >
              <input
                type="radio"
                name="timing"
                value={value}
                checked={values.timing === value}
                onChange={() => change("timing", value)}
                className="size-4 accent-ink"
              />
              {label}
            </label>
          ))}
        </div>
        <FieldError id="waitlist-timing" error={errors.timing} />
      </fieldset>
      <div>
        <button type="submit" disabled={status === "sending"} className={`${primaryButton} w-full sm:w-auto`}>
          {status === "sending" ? "Joining" : "Join early access"}
        </button>
        {status === "failed" && (
          <p role="alert" className="mt-4 text-danger">
            Couldn&apos;t add you to the list. Your answers are still here. Try again in a minute.
          </p>
        )}
        <p className="mt-4 text-sm text-ink-muted">We use these answers only to reply to you about outbound calls.</p>
      </div>
    </form>
  );
}
