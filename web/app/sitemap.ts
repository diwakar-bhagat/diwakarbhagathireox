import type { MetadataRoute } from "next";
import { ROUNDS } from "@/lib/catalog";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const paths = ["/", "/proof", "/open-work", "/practice", "/about", "/outbound-calls", ...ROUNDS.map((r) => `/rounds/${r.slug}`)];
  return paths.map((path) => ({ url: path === "/" ? `${base}/` : `${base}${path}` }));
}
