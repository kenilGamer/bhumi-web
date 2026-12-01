// Explore in 3D smoke test: node scripts/smoke-explore.mjs <outDir> [baseUrl]
// Uses SwiftShader so WebGL works headless. Prints "name: ok|FAIL", exits 1 on any FAIL.
import { chromium } from "playwright-core";
import sharp from "sharp";
const out = process.argv[2] || null;
const base = process.argv[3] ?? "http://localhost:3600";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const GL = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
const results = [];
const check = (name, ok, detail = "") => {
  results.push(!!ok);
  console.log(`${name}: ${ok ? "ok" : "FAIL"}${detail ? " — " + detail : ""}`);
};
const shot = (p, name) => (out ? p.screenshot({ path: `${out}/${name}.png` }) : null);
const trigger = (p) => p.getByRole("button", { name: "Explore in 3D" });
const wrapper = (p) => p.locator("dialog[open] [data-explore-lighting]");
const ready = (p) => p.locator("dialog[open] [data-explore-ready]").waitFor({ timeout: 20000 });
const cam = (p) => wrapper(p).getAttribute("data-explore-camera");

const b = await chromium.launch({ executablePath: CHROME, args: GL });

// --- main flow (desktop) -------------------------------------------------
{
  const p = await b.newPage({ viewport: { width: 1600, height: 960 } });
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  const scripts = [];
  p.on("response", async (r) => {
    if (r.request().resourceType() !== "script") return;
    const body = await r.text().catch(() => "");
    scripts.push({ url: r.url(), three: body.includes("WebGLRenderer") });
  });
  await p.goto(base + "/", { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  const before = scripts.length;
  const threeBefore = scripts.some((s) => s.three);

  await trigger(p).click();
  await ready(p).catch(() => {});
  await p.waitForTimeout(800);
  const threeAfter = scripts.slice(before).some((s) => s.three);
  check("no three before click", !threeBefore && threeAfter, `before=${threeBefore} after=${threeAfter}`);
  check("opens with a canvas", (await p.locator("dialog[open] canvas").count()) === 1);
  check("caption shown", await p.getByText("Concept model, simplified. Not a completed project.").isVisible());
  check("four in-scene markers", (await p.locator("dialog[open] [data-explore-lighting] button[aria-hidden='true']").count()) === 4);
  await shot(p, "overview-evening");

  // lighting relights: data hook + measurably brighter frame
  const mean = async () => {
    const st = await sharp(await p.screenshot()).stats();
    return st.channels.slice(0, 3).reduce((a, c) => a + c.mean, 0) / 3;
  };
  const dark = await mean();
  await p.locator("dialog[open]").getByRole("radio", { name: /Daylight/ }).click();
  await p.waitForTimeout(800);
  const light = await mean();
  const mood = await wrapper(p).getAttribute("data-explore-lighting");
  check("lighting relights", mood === "day" && light > dark + 40, `evening=${dark.toFixed(0)} day=${light.toFixed(0)}`);
  await shot(p, "overview-day");
  await p.locator("dialog[open]").getByRole("radio", { name: /Evening/ }).click();
  await p.waitForTimeout(500);
  // zone flies camera + syncs hero
  const c0 = await cam(p);
  await p.locator("dialog[open]").getByRole("button", { name: "02 Dining" }).click();
  await p.waitForFunction((v) => document.querySelector("dialog[open] [data-explore-lighting]")?.getAttribute("data-explore-camera") !== v, c0, { timeout: 3000 }).catch(() => {});
  await p.waitForTimeout(1500);
  const heroActive = await p.locator('#hero button[aria-pressed="true"][aria-label$="zone"]').getAttribute("aria-label").catch(() => "");
  check("zone flies camera", (await cam(p)) !== c0 && heroActive?.startsWith("02"), `hero=${heroActive}`);
  await shot(p, "dining-evening");

  await p.locator("dialog[open]").getByRole("radio", { name: /Daylight/ }).click();
  await p.waitForTimeout(800);
  await shot(p, "dining-day");
  await p.locator("dialog[open]").getByRole("radio", { name: /Golden Hour/ }).click();
  await p.locator("dialog[open]").getByRole("button", { name: "04 Reading Lounge" }).click();
  await p.waitForTimeout(1800);
  await shot(p, "lounge-golden");
  await p.locator("dialog[open]").getByRole("button", { name: "01 Living" }).click();
  await p.waitForTimeout(1800);
  await shot(p, "living-golden");
  await p.locator("dialog[open]").getByRole("button", { name: "03 Library Wall" }).click();
  await p.waitForTimeout(1800);
  await shot(p, "library-golden");

  // page scroll locked while open
  const y0 = await p.evaluate(() => scrollY);
  await p.mouse.move(800, 300);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(400);
  check("focus returns to trigger", await trigger(p).evaluate((el) => el === document.activeElement));
  await trigger(p).click();
  await ready(p).catch(() => {});
  await p.mouse.wheel(0, 900);
  await p.waitForTimeout(600);
  const yOpen = await p.evaluate(() => scrollY);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(400);
  await p.mouse.wheel(0, 900);
  await p.waitForTimeout(1200);
  const yAfter = await p.evaluate(() => scrollY);
  check("page scroll locked", yOpen === y0 && yAfter > y0, `y0=${y0} open=${yOpen} after=${yAfter}`);
  await p.evaluate(() => scrollTo(0, 0));
  await p.waitForTimeout(400);

  // reopen three times
  let reopenOk = true;
  for (let i = 0; i < 3; i++) {
    await trigger(p).click();
    const ok = await ready(p).then(() => true).catch(() => false);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(300);
    const back = await trigger(p).evaluate((el) => el === document.activeElement);
    reopenOk = reopenOk && ok && back;
  }
  check("reopens three times", reopenOk && errs.length === 0, errs.join(" | "));
  await p.close();
}

// --- deep link -----------------------------------------------------------
{
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto(base + "/#explore", { waitUntil: "networkidle" });
  const opened = await p.locator("dialog[open]").waitFor({ timeout: 8000 }).then(() => true).catch(() => false);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  check("hash opens and close clears it", opened && (await p.evaluate(() => location.hash)) === "");
  await p.close();
}

// --- reduced motion: camera cuts, no auto-orbit ------------------------------
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  await p.goto(base + "/", { waitUntil: "networkidle" });
  await trigger(p).click();
  await ready(p);
  await p.waitForTimeout(300);
  await p.locator("dialog[open]").getByRole("button", { name: "03 Library Wall" }).click();
  await p.waitForTimeout(300);
  const a = await cam(p);
  await p.waitForTimeout(1000);
  const bb = await cam(p);
  check("reduced motion cuts", a === bb && a === "2.0,3.6,3.8", `a=${a} b=${bb}`);
  await ctx.close();
}

// --- mobile ----------------------------------------------------------------
{
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await p.goto(base + "/", { waitUntil: "networkidle" });
  await trigger(p).scrollIntoViewIfNeeded();
  await trigger(p).click();
  const ok = await ready(p).then(() => true).catch(() => false);
  await p.waitForTimeout(800);
  await shot(p, "mobile");
  check("mobile opens", ok);
  // a sideways (slightly diagonal) swipe on the zone row must not be cancelled
  const prevented = await p.evaluate(() => {
    const row = document.querySelector('dialog[open] ul[aria-labelledby="explore-zones"]');
    const r = row.getBoundingClientRect();
    const touch = (x, y) => new Touch({ identifier: 1, target: row, clientX: x, clientY: y });
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    row.dispatchEvent(new TouchEvent("touchstart", { touches: [touch(x, y)], targetTouches: [touch(x, y)], changedTouches: [touch(x, y)], bubbles: true, cancelable: true }));
    const move = new TouchEvent("touchmove", { touches: [touch(x - 40, y + 8)], targetTouches: [touch(x - 40, y + 8)], changedTouches: [touch(x - 40, y + 8)], bubbles: true, cancelable: true });
    row.dispatchEvent(move);
    row.dispatchEvent(new TouchEvent("touchend", { touches: [], changedTouches: [touch(x - 40, y + 8)], bubbles: true, cancelable: true }));
    return move.defaultPrevented;
  });
  check("zone row swipes on touch", !prevented);
  await p.close();
}
await b.close();

// --- failed 3D chunk (e.g. stale deploy): fallback, not the error page ----------
{
  const fb = await chromium.launch({ executablePath: CHROME, args: GL });
  const p = await fb.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(base + "/", { waitUntil: "networkidle" });
  await p.route("**/_next/static/chunks/**", (r) => r.abort());
  await trigger(p).click();
  const note = await p.getByText("3D isn't supported on this device").waitFor({ timeout: 8000 }).then(() => true).catch(() => false);
  const errorPage = await p.getByText("We couldn't load this page").count();
  const hero = await p.locator("#hero-title").count();
  check("chunk failure falls back", note && errorPage === 0 && hero === 1, `note=${note} errorPage=${errorPage} hero=${hero}`);
  await fb.close();
}

// --- no WebGL: fallback --------------------------------------------------
{
  const nb = await chromium.launch({ executablePath: CHROME, args: ["--disable-gpu", "--disable-webgl", "--disable-software-rasterizer"] });
  const p = await nb.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(base + "/", { waitUntil: "networkidle" });
  await trigger(p).click();
  const note = await p.getByText("3D isn't supported on this device").isVisible({ timeout: 5000 }).catch(() => false);
  const img = await p.locator("dialog[open] img").count();
  await shot(p, "fallback");
  check("no-webgl fallback", note && img === 1 && errs.length === 0, errs.join(" | "));
  await nb.close();
}

process.exit(results.every(Boolean) ? 0 : 1);
