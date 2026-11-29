// Loads pages in a real browser and reports console errors (incl. React
// hydration mismatches). Run against `next dev`, which reports them verbosely.
//   node scripts/check-hydration.mjs [baseUrl]
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://localhost:3200";
const paths = [
  "/",
  "/services",
  "/services/modular-kitchen",
  "/projects",
  "/projects/nexus-villa",
  "/about",
  "/process",
  "/insights",
  "/insights/layering-light-at-home",
  "/contact",
  "/privacy-policy",
  "/system",
];

const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
let failures = 0;
for (const vp of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  const page = await browser.newPage({ viewport: vp });
  for (const p of paths) {
    const errors = [];
    const onConsole = (m) => {
      if (m.type() === "error" || /hydrat/i.test(m.text())) errors.push(m.text().slice(0, 300));
    };
    const onError = (e) => errors.push(`pageerror: ${e.message.slice(0, 300)}`);
    page.on("console", onConsole);
    page.on("pageerror", onError);
    await page.goto(base + p, { waitUntil: "networkidle" });
    // scroll through so reveals and lazy content run
    for (let i = 0; i < 12; i++) {
      await page.mouse.wheel(0, 700);
      await page.waitForTimeout(80);
    }
    await page.waitForTimeout(800);
    page.off("console", onConsole);
    page.off("pageerror", onError);
    if (errors.length) failures++;
    console.log(`${vp.width}px ${p}: ${errors.length ? "\n  " + errors.join("\n  ") : "ok"}`);
  }
  // client-side navigation between pages (exercises scope revert/re-run)
  await page.goto(base + "/", { waitUntil: "networkidle" });
  const navErrors = [];
  page.on("console", (m) => m.type() === "error" && navErrors.push(m.text().slice(0, 300)));
  for (const href of ["/services", "/services/modular-kitchen", "/projects", "/projects/nexus-villa", "/insights", "/insights/layering-light-at-home", "/about", "/"]) {
    await page.evaluate((h) => document.querySelector(`a[href="${h}"]`)?.click(), href);
    await page.waitForTimeout(1500);
  }
  console.log(`${vp.width}px client navigation: ${navErrors.length ? navErrors.join("\n  ") : "ok"}`);
  if (navErrors.length) failures++;
  await page.close();
}
await browser.close();
process.exit(failures ? 1 : 0);
