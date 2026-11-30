import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-28">
      <h1 className="text-5xl leading-tight">This page doesn&apos;t exist.</h1>
      <Link href="/" className="mt-6 inline-block underline underline-offset-2">
        Go to the homepage
      </Link>
    </main>
  );
}
