import type { Metadata } from "next";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { page, primaryButton } from "@/components/ui/styles";
import { COMPANY_LINKEDIN, FORMS_OPEN } from "@/lib/site";
import { pageSeo } from "@/lib/seo";
import { WaitlistForm } from "@/components/waitlist/WaitlistForm";

export const metadata: Metadata = pageSeo({
  title: "Voice agent for outbound business calls",
  path: "/outbound-calls",
  description: "hireox is building a voice agent that places outbound calls for businesses. It launches in February 2027.",
});

export default function OutboundCallsPage() {
  return (
    <main className={page}>
      <TwoToneHeading as="h1" size="title" first="Outbound calls" second="your team doesn't have to dial." />
      <div className="mt-12 flex flex-col gap-6 text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">
        <p>To the teams with a list of people to call,</p>
        <p>
          hireox started with TARS, an interviewer that asks a question out loud, listens, and writes the next question
          from your answer. We&apos;re now building that for the phone: a voice agent that places outbound calls for
          businesses.
        </p>
        <p>It isn&apos;t finished. It launches in February 2027, and there is no demo or price yet.</p>
        <p>
          If you can&apos;t wait until then, tell us who you call, in which countries, and what a good call ends with.
          We&apos;ll read it and write back.
        </p>
        <p>
          Rules for automated calls differ by country. Some need the person&apos;s consent first, and others need a
          registered number. So tell us where you call, even if it&apos;s only one place.
        </p>
        <p className="text-ink-muted">The hireox team</p>
      </div>
      <section aria-labelledby="join" className="mt-20 border-t border-rule pt-14">
        <h2 id="join" className="text-statement">
          Join early access
        </h2>
        <div className="mt-8">
          {FORMS_OPEN ? (
            <WaitlistForm />
          ) : (
            <>
              <p className="text-lg text-ink-muted">Send us a message on LinkedIn with who you call, where, and when you need it.</p>
              <a href={COMPANY_LINKEDIN} className={`${primaryButton} mt-6`}>
                Message hireox on LinkedIn
              </a>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
