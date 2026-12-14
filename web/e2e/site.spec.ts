import { test, expect, type Page } from "@playwright/test";

const PAGES = ["/", "/proof", "/proof?github=a%20b", "/open-work", "/assignments", "/assignments/agent-loop", "/practice", "/rounds/hr", "/rounds/technical", "/about", "/outbound-calls"];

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
  const html = (await response!.text()).replace(/&#x27;|&apos;/g, "'").replace(/<[^>]+>/g, "");
  expect(html).toContain("Show your work before the interview.");
  expect(html).toContain("Someone else approved it");
  expect(html).toContain("Fix an agent that won't stop");
  await context.close();
});

test("an address that doesn't exist is a 404", async ({ request }) => {
  for (const path of ["/no-such-page", "/assignments/no-such-assignment"]) expect((await request.get(path)).status()).toBe(404);
});

test("unknown round is a 404", async ({ page }) => {
  const response = await page.goto("/rounds/dsa");
  expect(response!.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "This page doesn't exist." })).toBeVisible();
});

test("a round is picked by keyboard", async ({ page }) => {
  await page.goto("/practice");
  const card = page.getByRole("button", { name: /HR round/ });
  await card.focus();
  await page.keyboard.press("Enter");
  await expect(card).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: "More about the HR round" })).toBeVisible();
});

test("early access shows what is missing and sends nothing", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (request) => request.url().includes("googleapis.com") && sent.push(request.url()));
  await page.goto("/outbound-calls");
  await page.getByRole("button", { name: "Join early access" }).click();
  await expect(page.getByLabel("Work email")).toBeFocused();
  await expect(page.getByText("Choose when you need it.")).toBeVisible();
  expect(sent).toEqual([]);
});

test("a wrong username is explained and kept", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("GitHub username").fill("a b");
  await page.getByLabel("GitHub username").press("Enter");
  await expect(page).toHaveURL(/\/proof\?github=a/);
  await expect(page.getByLabel("GitHub", { exact: true })).toHaveValue("a b");
  await expect(page.getByText("Enter your GitHub username")).toBeVisible();
});

test("the logos move and can be stopped", async ({ page }) => {
  await page.goto("/");
  const row = page.locator(".fx-drift").first();
  const place = () => row.evaluate((el) => getComputedStyle(el).transform);
  const start = await place();
  await page.waitForTimeout(300);
  expect(await place()).not.toBe(start);
  await page.getByRole("button", { name: "Pause motion" }).first().click();
  const stopped = await place();
  await page.waitForTimeout(300);
  expect(await place()).toBe(stopped);
});

test("the footer wordmark lights up under the pointer", async ({ page }) => {
  await page.goto("/about");
  const word = page.locator(".fx-wordmark");
  const light = () => word.evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--light")));
  await word.scrollIntoViewIfNeeded();
  expect(await light()).toBe(0);
  await word.hover();
  await expect.poll(light).toBe(1);
  await page.mouse.move(5, 5);
  await expect.poll(light).toBe(0);
});

test("the command-line tool is served", async ({ request }) => {
  const response = await request.get("/hireox.mjs");
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain("#!/usr/bin/env node");
});

test("background motion can be paused", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Pause background motion" }).click();
  await expect(page.getByRole("button", { name: "Play background motion" })).toBeVisible();
  await page.waitForTimeout(300);
  const first = await page.screenshot();
  await page.waitForTimeout(500);
  expect(first.equals(await page.screenshot())).toBe(true);
});

const coin = (page: Page) => page.getByRole("main").locator("canvas").first();
const picture = (page: Page) => coin(page).evaluate((el) => (el as HTMLCanvasElement).toDataURL());

test("the coin turns by itself and can be thrown", async ({ page }) => {
  await page.goto("/");
  await expect(coin(page)).toHaveAttribute("data-ready", "");
  const before = await picture(page);
  await page.waitForTimeout(400);
  expect(await picture(page)).not.toBe(before);

  // Paused, so only the hand moves it.
  await page.getByRole("button", { name: "Pause background motion" }).click();
  const still = await picture(page);
  const box = (await coin(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 30, box.y + box.height / 2);
  await page.mouse.up();
  expect(await picture(page)).not.toBe(still);
});

test("the coin holds still with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(coin(page)).toHaveAttribute("data-ready", "");
  const first = await picture(page);
  await page.waitForTimeout(500);
  expect(await picture(page)).toBe(first);
});

test("the first Tab reaches the skip link", async ({ page }) => {
  await page.goto("/about");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("main").getByRole("link").first()).toBeFocused();
});

test("screenshots for review", async ({ page }) => {
  // Scroll-driven parts are only all visible at once with reduced motion.
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [name, path] of [["home", "/"], ["proof", "/proof?github=a%20b"], ["open-work", "/open-work"], ["practice", "/practice"], ["outbound-calls", "/outbound-calls"]]) {
      await page.goto(path);
      await page.screenshot({ path: `e2e/__screenshots__/${name}-${width}.png`, fullPage: true });
    }
  }
});
