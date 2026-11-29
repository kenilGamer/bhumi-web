// Visual check: node scripts/screenshot.mjs <baseUrl> <outDir> [path=/] [--full] [--menu] [--click=selector]
import { chromium } from "playwright-core";
import fs from "node:fs/promises";

const [base, out, path = "/", ...flags] = process.argv.slice(2);
const full = flags.includes("--full");
const menu = flags.includes("--menu");
const click = flags.find((f) => f.startsWith("--click="))?.slice(8);
const wait = Number(flags.find((f) => f.startsWith("--wait="))?.slice(7) ?? 700);
const only = flags.find((f) => f.startsWith("--only="))?.slice(7)?.split(",");

const viewports = [
  ["mobile", 390, 844],
  ["tablet", 820, 1180],
  ["laptop", 1280, 800],
  ["desktop", 1600, 960],
  ["wide", 2560, 1440],
].filter(([n]) => !only || only.includes(n));

const executablePath =
  process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath });
const errors = [];
for (const [name, width, height] of viewports) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && errors.push(`${name} console: ${m.text()}`));
  await page.goto(base + path, { waitUntil: "networkidle" });
  if (menu) await page.click('button[aria-controls="mobile-menu"]').catch(() => {});
  if (click) await page.click(click).catch((e) => errors.push(`${name}: click failed ${e.message}`));
  await page.waitForTimeout(wait);
  if (full) {
    // walk the page so scroll-triggered reveals fire before the capture
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += Math.round(height * 0.6)) {
      await page.mouse.wheel(0, Math.round(height * 0.6));
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(1600);
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 0) errors.push(`${name}: horizontal overflow ${overflow}px`);
  const tag = path.replace(/\W+/g, "_") || "home";
  await page.screenshot({ path: `${out}/${tag}-${name}${menu ? "-menu" : ""}.png`, fullPage: full });
  await page.close();
}
await browser.close();
console.log(errors.length ? errors.join("\n") : "no errors, no overflow");
