import Form from "next/form";
import { Coin } from "@/components/coin/Coin";
import { BackedBy } from "@/components/site/BackedBy";
import { primaryButton } from "@/components/ui/styles";
import { fieldClass } from "@/components/waitlist/Field";

export function Hero() {
  return (
    <section data-orb="field" className="relative flex min-h-svh flex-col items-center justify-center px-5 py-28 text-center">
      <div aria-hidden className="fx-veil absolute inset-0" />
      <div className="fx-leave relative flex flex-col items-center">
        <Coin loose className="mb-7 size-hero-coin" />
        <h1 className="max-w-5xl text-hero">Show your work before the interview.</h1>
        <p className="mt-6 max-w-2xl text-balance text-lede text-ink-muted">
          hireox reads your public code, links every claim to its source, and tells you what to build next.
        </p>
        <Form action="/proof" className="mt-9 flex w-full max-w-lg flex-col gap-3 sm:flex-row">
          <label htmlFor="hero-github" className="sr-only">
            GitHub username
          </label>
          <input
            id="hero-github"
            name="github"
            required
            placeholder="GitHub username"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className={`${fieldClass} rounded-full px-6 placeholder:text-ink-muted`}
          />
          <button type="submit" className={primaryButton}>
            Build my report
          </button>
        </Form>
      </div>
      {/* Outside the block above, whose fade would cut the badge off from the particles it blurs. */}
      <BackedBy className="fx-leave relative mt-9" />
    </section>
  );
}
