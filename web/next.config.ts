import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";
import { buildRewrites } from "./lib/rewrites";

const nextConfig: NextConfig = {
  outputFileTracingRoot: fileURLToPath(new URL(".", import.meta.url)),
  rewrites: async () => buildRewrites(process.env.LEGACY_CLIENT_ORIGIN),
};

export default nextConfig;
