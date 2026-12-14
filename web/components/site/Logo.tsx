import Image from "next/image";
import head from "@/components/coin/head.webp";
import whole from "@/components/coin/whole.webp";

// How much of its box the coin fills. The rest is room for the near edge to swing towards you (components/coin).
export const COIN_FILL = 0.92;

// The coin seen straight on. It is also what shows before the turning coin loads, or where WebGL is missing. Small
// ones show only the head of the figure. Both pictures are the turning coin itself (tools/coin/stills.mjs).
export function Logo({ className, large = false }: { className?: string; large?: boolean }) {
  const pixels = large ? 432 : 120;
  return (
    <Image aria-hidden alt="" src={large ? whole : head} width={pixels} height={pixels} loading="eager" unoptimized className={className} />
  );
}
