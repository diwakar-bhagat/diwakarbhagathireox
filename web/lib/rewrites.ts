export type Rewrite = { source: string; destination: string };

export type RewriteGroups = {
  beforeFiles: Rewrite[];
  afterFiles: Rewrite[];
  fallback: Rewrite[];
};

// Routes the new site doesn't own fall through to the legacy Vite client,
// so the app keeps working while screens move over one at a time.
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
    afterFiles: [],
    fallback: [{ source: "/:path*", destination: `${origin}/:path*` }],
  };
}
