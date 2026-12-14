import Link from "next/link";
import { textLink, wrap } from "@/components/ui/styles";

export function ForBusinesses() {
  return (
    <section data-orb="off" aria-labelledby="businesses" className={`${wrap} pb-24 md:pb-32`}>
      <div className="mx-auto max-w-3xl">
        <h2 id="businesses" className="font-semibold tracking-tight text-3xl leading-tight">
          For companies that call people
        </h2>
        <p className="mt-3 text-ink-muted">
          We&apos;re building a voice agent that places outbound calls for businesses. It launches in February 2027.
        </p>
        <Link href="/outbound-calls" className={`${textLink} mt-4 inline-block py-2`}>
          Read the letter and join early access
        </Link>
      </div>
    </section>
  );
}
