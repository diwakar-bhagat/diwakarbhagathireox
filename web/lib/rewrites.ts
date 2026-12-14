import { LEGACY_ROUTES } from "./site";

export type Rewrite = { source: string; destination: string };

export type RewriteGroups = {
  beforeFiles: Rewrite[];
  afterFiles: Rewrite[];
  fallback: Rewrite[];
};

// What the legacy Vite client still serves: its screens, saved reports, and the files they load. Nothing else goes
// there, because it answers 200 for any address and search engines would list pages that don't exist.
const LEGACY_PATHS = [...Object.values(LEGACY_ROUTES), "/report/:path*", "/assets/:path*"];

export function buildRewrites(legacyOrigin: string | undefined): RewriteGroups {
  const origin = (legacyOrigin ?? "").trim().replace(/\/+$/, "");
  if (!origin) {
    throw new Error("LEGACY_CLIENT_ORIGIN is not set");
  }
  if (!/^https?:\/\//.test(origin)) {
    throw new Error("LEGACY_CLIENT_ORIGIN must start with http:// or https://");
  }
  return {
    beforeFiles: [],
    // The old site's icon lived here. Google still asks for it.
    afterFiles: [{ source: "/image.png", destination: "/icon.png" }],
    fallback: LEGACY_PATHS.map((path) => ({ source: path, destination: `${origin}${path}` })),
  };
}
