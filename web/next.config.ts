import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";
import { buildRewrites } from "./lib/rewrites";
import { closedRedirects } from "./lib/site";

const nextConfig: NextConfig = {
  outputFileTracingRoot: fileURLToPath(new URL(".", import.meta.url)),
  redirects: async () => closedRedirects(),
  rewrites: async () => buildRewrites(process.env.LEGACY_CLIENT_ORIGIN),
};

export default nextConfig;
