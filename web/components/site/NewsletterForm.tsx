"use client";

import { useState, type FormEvent } from "react";
import { normalizeEmail, subscribeToNewsletter } from "@/lib/newsletter";

type State = "idle" | "sending" | "subscribed" | "exists" | "invalid" | "failed";

const MESSAGES: Record<Exclude<State, "idle" | "sending">, string> = {
  subscribed: "You're subscribed.",
  exists: "This email is already subscribed.",
  invalid: "Enter a valid email address.",
  failed: "Couldn't subscribe. Try again in a minute.",
};

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!normalizeEmail(email)) {
      setState("invalid");
      return;
    }
    setState("sending");
    try {
      const { status } = await subscribeToNewsletter(email);
      setState(status);
      if (status === "subscribed") setEmail("");
    } catch (error) {
      console.error("newsletter subscribe failed", error);
      setState("failed");
    }
  }

  const message = state === "idle" || state === "sending" ? "" : MESSAGES[state];
  const isError = state === "invalid" || state === "failed";

  return (
    <form onSubmit={onSubmit} noValidate className="flex max-w-sm flex-col gap-2">
      <label htmlFor="newsletter-email" className="text-sm font-medium">
        Get product updates by email
      </label>
      <div className="flex gap-2">
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={isError || undefined}
          aria-describedby="newsletter-status"
          className="min-h-11 min-w-0 flex-1 rounded-field border border-field bg-paper-raised px-3 text-base text-ink"
        />
        <button
          type="submit"
          disabled={state === "sending"}
          className="fx-press fx-glass min-h-11 rounded-field px-4 text-sm font-medium disabled:opacity-60"
        >
          Subscribe
        </button>
      </div>
      <p id="newsletter-status" role="status" className={`min-h-5 text-sm ${isError ? "text-danger" : "text-ink-muted"}`}>
        {message}
      </p>
    </form>
  );
}
