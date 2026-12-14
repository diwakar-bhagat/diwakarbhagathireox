import { Logo } from "./Logo";

export function BackedBy({ className = "" }: { className?: string }) {
  return (
    <p className={`fx-frost inline-flex items-center gap-2.5 rounded-full py-2 pl-2.5 pr-4 text-base font-medium ${className}`}>
      <Logo className="size-6 shrink-0" />
      Backed by contributors
    </p>
  );
}
