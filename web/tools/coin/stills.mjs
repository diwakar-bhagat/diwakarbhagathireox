// Takes the coin's still pictures with the site's own renderer, so the flat coin and the turning one are the same coin.
// Run it from web/ after changing the relief, the shader or the light: npm run build:coin. sharp comes with Next.js.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import sharp from "sharp";

const web = resolve(import.meta.dirname, "../..");
const at = (path) => join(web, path);
const base64 = (path) => readFileSync(at(path), "base64");

// An .ico is a list of sizes followed by the PNGs themselves.
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(([size, png], i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(png.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([head, ...images.map(([, png]) => png)]);
}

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
const tab = (size) => sharp(head).trim().resize(size, size, { fit: "contain", background: "transparent" }).png().toBuffer();
// Google asks for a square whose side is a multiple of 48.
writeFileSync(at("public/icon.png"), await tab(192));
writeFileSync(at("public/favicon.ico"), ico([[16, await tab(16)], [32, await tab(32)], [48, await tab(48)]]));
for (const [path, size] of [["public/apple-icon.png", 180], ["../client/public/image.png", 512], ["../client/src/assets/image.png", 512]]) {
  const coin = await sharp(head).trim().resize(Math.round(size * 0.84), Math.round(size * 0.84), { fit: "contain", background: "black" }).toBuffer();
  await sharp({ create: { width: size, height: size, channels: 3, background: "black" } }).composite([{ input: coin }]).png().toFile(at(path));
}
