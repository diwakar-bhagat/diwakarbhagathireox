import { INTERVIEWS_OPEN, LEGACY_ROUTES } from "@/lib/site";
import { ButtonArrow } from "@/components/ui/ButtonArrow";
import { primaryButton } from "@/components/ui/styles";

// Nothing while interviews are closed, so no button leads to a page that can't answer.
export function StartInterview({ children, className = "" }: { children: string; className?: string }) {
  if (!INTERVIEWS_OPEN) return null;
  return (
    <a href={LEGACY_ROUTES.startInterview} className={`${primaryButton} ${className}`}>
      {children}
      <ButtonArrow />
    </a>
  );
}
