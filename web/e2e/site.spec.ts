import { test, expect } from "@playwright/test";

const PAGES = ["/", "/rounds/hr", "/rounds/technical", "/about"];

test("no horizontal scroll at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of PAGES) {
    await page.goto(path);
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth, path).toBeLessThanOrEqual(360);
  }
});

test("content visible with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const headings = page.locator("h2");
  expect(await headings.count()).toBeGreaterThan(0);
  for (const h of await headings.all()) {
    await expect(h).toBeVisible();
    expect(await h.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  }
});

test("server HTML has the story without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const response = await page.goto("/");
  const html = (await response!.text()).replace(/&#x27;|&apos;/g, "'");
  expect(html).toContain("Practise the interview before it counts.");
  expect(html).toContain("HR round");
  expect(html).toContain("Technical round");
  await context.close();
});

test("unknown round is a 404", async ({ page }) => {
  const response = await page.goto("/rounds/dsa");
  expect(response!.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "This page doesn't exist." })).toBeVisible();
});

test("round card opens by keyboard", async ({ page }) => {
  await page.goto("/");
  const header = page.getByRole("button", { name: /HR round/ });
  await header.focus();
  await page.keyboard.press("Enter");
  await expect(header).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText("TARS might ask:").first()).toBeVisible();
});

test("screenshots for review", async ({ page }) => {
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.screenshot({ path: `e2e/__screenshots__/home-${width}.png`, fullPage: true });
  }
});
