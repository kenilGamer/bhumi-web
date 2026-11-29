// Hero interaction smoke test: node scripts/smoke-hero.mjs <outDir> [baseUrl]
import { chromium } from "playwright-core";
const out = process.argv[2];
const base = process.argv[3] ?? "http://localhost:3100";
const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const p = await b.newPage({ viewport: { width: 1600, height: 960 } });
const errs = [];
p.on("pageerror", (e) => errs.push(e.message));
await p.goto(base + "/", { waitUntil: "networkidle" });
await p.waitForTimeout(3200);
const r = {};
r.introDone = await p.evaluate(() => !document.documentElement.classList.contains("motion"));
r.headlineVisible = await p.locator("#hero-title").isVisible();

// Lighting: open panel, arrow to next mood, kelvin stat must change
const kelvinBefore = await p.locator("#hero ul.grid-cols-3 > li").nth(1).innerText();
await p.locator('button[aria-controls$="-lighting-panel"]:visible').click();
await p.locator('[role="radio"][aria-checked="true"]:visible').first().focus();
await p.keyboard.press("ArrowDown");
await p.waitForTimeout(800);
r.lighting = (await p.locator('[role="radio"][aria-checked="true"]:visible').first().innerText()).split("\n")[1];
r.kelvinChanged = kelvinBefore !== (await p.locator("#hero ul.grid-cols-3 > li").nth(1).innerText());
r.filter = await p.evaluate(() => getComputedStyle(document.querySelector("[data-hero-float] img")).filter);
await p.screenshot({ path: `${out}/interact-lighting.png` });
await p.keyboard.press("Escape");

// Zones: next button and hotspot
await p.click('button[aria-label="Next zone"]');
r.zoneAfterNext = await p.locator('[aria-live="polite"] .font-serif').first().innerText();
await p.click('button[aria-label^="04 "]:visible >> nth=0', { force: true });
r.zoneAfterPin = await p.locator('[aria-live="polite"] .font-serif').first().innerText();

// Film dialog
await p.mouse.move(5, 5);
await p.click('button[aria-haspopup="dialog"]');
await p.waitForTimeout(1000);
r.filmOpen = await p.evaluate(() => document.querySelector("dialog")?.open);
await p.keyboard.press("Escape");
r.filmClosed = await p.evaluate(() => !document.querySelector("dialog")?.open);

// Lenis + ScrollTrigger: wheel scroll moves the page and scrubs the model
await p.mouse.move(800, 500);
await p.mouse.wheel(0, 700);
await p.waitForTimeout(1500);
r.scrollY = await p.evaluate(() => Math.round(scrollY));
r.lenis = await p.evaluate(() => document.documentElement.classList.contains("lenis"));
r.modelScrubbed = await p.evaluate(() => getComputedStyle(document.querySelector("[data-hero-scroll]")).transform !== "none");
r.headerMode = await p.locator("header").getAttribute("data-mode");

// Reduced motion: no intro class, no autoplay, no Lenis
const rm = await b.newPage({ viewport: { width: 1600, height: 960 }, reducedMotion: "reduce" });
await rm.goto(base + "/", { waitUntil: "networkidle" });
const s1 = await rm.locator('[aria-live="polite"] .font-serif').first().innerText();
await rm.waitForTimeout(8000);
r.reducedNoAutoplay = s1 === (await rm.locator('[aria-live="polite"] .font-serif').first().innerText());
r.reducedNoLenis = await rm.evaluate(() => !document.documentElement.classList.contains("lenis"));
r.reducedNoMotionClass = await rm.evaluate(() => !document.documentElement.classList.contains("motion"));
r.errs = errs;
console.log(r);
await b.close();
