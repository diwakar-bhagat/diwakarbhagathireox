// Takes the coin's still pictures with the site's own renderer, so the flat coin and the turning one are the same coin.
// Run it from web/ after changing the relief, the shader or the light: npm run build:coin. sharp comes with Next.js.
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import sharp from "sharp";

const web = resolve(import.meta.dirname, "../..");
const at = (path) => join(web, path);
const base64 = (path) => readFileSync(at(path), "base64");

const scratch = mkdtempSync(join(tmpdir(), "coin-"));
const script = join(scratch, "coin.js");
await build({ entryPoints: [at("components/coin/renderer.ts")], bundle: true, format: "iife", globalName: "Coin", outfile: script, alias: { "@": web } });

const browser = await chromium.launch();
const page = await browser.newPage();
await page.addScriptTag({ path: script });
const shots = await page.evaluate(async (files) => {
  const picture = (file) => createImageBitmap(new Blob([Uint8Array.from(atob(file), (c) => c.charCodeAt(0))]), {
    imageOrientation: "flipY", colorSpaceConversion: "none", premultiplyAlpha: "none",
  });
  const [studio, volume, lines] = await Promise.all(files.map(picture));
  const coin = Coin.createCoinRenderer({ studio, volume, lines }, 0.92);
  return [Coin.WHOLE, Coin.HEAD].map((strike) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1024;
    coin.drawInto(canvas.getContext("2d"), 0, strike);
    return canvas.toDataURL().split(",")[1];
  });
}, ["studio", "volume", "lines"].map((name) => base64(`components/coin/${name}.webp`)));
await browser.close();
rmSync(scratch, { recursive: true });

const [whole, head] = shots.map((shot) => Buffer.from(shot, "base64"));
await sharp(whole).resize(432).webp({ quality: 84 }).toFile(at("components/coin/whole.webp"));
await sharp(head).resize(120).webp({ quality: 90 }).toFile(at("components/coin/head.webp"));
await sharp(head).trim().resize(96, 96, { fit: "contain", background: "transparent" }).png().toFile(at("app/icon.png"));
for (const [path, size] of [["app/apple-icon.png", 180], ["../client/public/image.png", 512], ["../client/src/assets/image.png", 512]]) {
  const coin = await sharp(head).trim().resize(Math.round(size * 0.84), Math.round(size * 0.84), { fit: "contain", background: "black" }).toBuffer();
  await sharp({ create: { width: size, height: size, channels: 3, background: "black" } }).composite([{ input: coin }]).png().toFile(at(path));
}
