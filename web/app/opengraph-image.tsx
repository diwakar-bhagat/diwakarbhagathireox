import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readColorTokens } from "@/lib/contrast";
import { SITE_NAME } from "@/lib/site";

export const alt = "hireox.ai: show your work before the interview.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const c = readColorTokens(readFileSync(join(process.cwd(), "app/tokens.css"), "utf8"));
  const coin = `data:image/png;base64,${readFileSync(join(process.cwd(), "app/apple-icon.png"), "base64")}`;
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
          <img alt="" src={coin} width={96} height={96} />
          {SITE_NAME}
        </div>
        <div style={{ fontSize: 84, lineHeight: 1.05, maxWidth: 960 }}>Show your work before the interview.</div>
        <div style={{ fontSize: 32, color: c["ink-muted"] }}>Proof from your public code, with a link for every line</div>
      </div>
    ),
    size,
  );
}
