// Tells Bing, Yandex, Seznam and Naver which pages exist, through indexnow.org. Google doesn't take part: use Search
// Console for it. Run after a deploy: node scripts/indexnow.mjs
import { existsSync } from "node:fs";
import { join } from "node:path";

// Public on purpose: the file with the same name in public/ proves that whoever sends this can write to the site.
const KEY = "3e0252769d976746a40c7274d978d18a";
const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://hireox.in").replace(/\/+$/, "");

if (!existsSync(join(import.meta.dirname, "../public", `${KEY}.txt`))) throw new Error(`public/${KEY}.txt is missing`);
const sitemap = await fetch(`${site}/sitemap.xml`);
if (!sitemap.ok) throw new Error(`${site}/sitemap.xml: HTTP ${sitemap.status}`);
const urlList = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const reply = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(site).host, key: KEY, keyLocation: `${site}/${KEY}.txt`, urlList }),
});
process.stdout.write(`${urlList.length} pages sent, HTTP ${reply.status} ${await reply.text()}\n`);
if (!reply.ok) process.exit(1);
