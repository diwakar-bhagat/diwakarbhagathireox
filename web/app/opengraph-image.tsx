import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readColorTokens } from "@/lib/contrast";

export const alt = "HireOX: practise the interview before it counts.";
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
        <div style={{ fontSize: 40, fontWeight: 700 }}>HireOX</div>
        <div style={{ fontSize: 84, lineHeight: 1.05, maxWidth: 960 }}>Practise the interview before it counts.</div>
        <div style={{ width: 120, height: 8, background: c["accent"] }} />
      </div>
    ),
    size,
  );
}
