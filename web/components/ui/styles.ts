const button =
  "fx-press group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-6 text-base font-medium whitespace-nowrap";

export const primaryButton = `${button} bg-ink text-on-ink hover:bg-white disabled:opacity-60`;

export const secondaryButton = `${button} fx-glass text-ink`;

export const textLink = "underline decoration-field underline-offset-4 hover:decoration-ink";

export const wrap = "mx-auto w-full max-w-6xl px-5 sm:px-8";

export const section = `${wrap} py-24 md:py-32`;

// Inner pages sit under the fixed header.
export const page = "relative mx-auto w-full max-w-3xl px-5 pb-24 pt-36 sm:px-8";
