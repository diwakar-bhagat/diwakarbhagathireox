import Link from "next/link";
import { page, textLink } from "@/components/ui/styles";

export default function NotFound() {
  return (
    <main className={`${page} min-h-svh`}>
      <h1 className="text-title">This page doesn&apos;t exist.</h1>
      <Link href="/" className={`${textLink} mt-6 inline-block py-2`}>
        Go to the homepage
      </Link>
    </main>
  );
}
