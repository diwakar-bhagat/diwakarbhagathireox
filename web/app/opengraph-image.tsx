import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Logo } from "@/components/site/Logo";
import { readColorTokens } from "@/lib/contrast";

export const alt = "hireox: show your work before the interview.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const c = readColorTokens(readFileSync(join(process.cwd(), "app/tokens.css"), "utf8"));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: c["paper"],
          color: c["ink"],
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 44, fontWeight: 700 }}>
          <Logo size={84} metal={c["steel"]} hole={c["paper"]} />
          hireox
        </div>
        <div style={{ fontSize: 84, lineHeight: 1.05, maxWidth: 960 }}>Show your work before the interview.</div>
        <div style={{ fontSize: 32, color: c["ink-muted"] }}>Proof from your public code, with a link for every line</div>
      </div>
    ),
    size,
  );
}
