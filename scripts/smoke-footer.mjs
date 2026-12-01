// Footer effects smoke test: node scripts/smoke-footer.mjs <outDir> <base> [path]
import { chromium } from "playwright-core";
const [out, base, path = "/"] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const r = {};
for (const vp of [{ width: 1440, height: 900, name: "desk" }, { width: 390, height: 844, name: "mob" }, { width: 1440, height: 1100, name: "tall" }]) {
  const p = await b.newPage({ viewport: vp });
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 200)));
  await p.goto(base + path, { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  const max = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const fh = await p.evaluate(() => document.getElementById("site-footer").offsetHeight);
  r[vp.name] = { footerH: fh, curtain: await p.evaluate(() => document.getElementById("site-footer").hasAttribute("data-curtain")) };
  const letterY = () => p.evaluate(() => [...document.querySelectorAll("[data-wm-letter]")].map((e) => Math.round(gsapY(e))).join(","));
  await p.evaluate(() => (window.gsapY = (e) => new DOMMatrix(getComputedStyle(e).transform).m42));
  for (const [i, f] of [[0, 0.5], [1, 0.8], [2, 1]].map(([i, f]) => [i, max - fh * (1 - f)])) {
    await p.evaluate((y) => window.scrollTo(0, y), Math.max(0, Math.round(f)));
    await p.waitForTimeout(1400);
    r[vp.name]["letters" + i] = await letterY();
    r[vp.name]["layer" + i] = await p.evaluate(() => Math.round(gsapY(document.querySelector("[data-footer-layer]"))));
    r[vp.name]["alpha" + i] = await p.evaluate(() => getComputedStyle(document.querySelector("[data-wordmark]")).getPropertyValue("--wm-a"));
    await p.screenshot({ path: `${out}/${vp.name}-${i}.png` });
  }
  if (vp.name === "desk") {
    const box = await p.locator("[data-wm-letter]").nth(2).boundingBox();
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 5 });
    await p.waitForTimeout(900);
    r.desk.spot = await p.evaluate(() => getComputedStyle(document.getElementById("site-footer")).getPropertyValue("--spot"));
    await p.screenshot({ path: `${out}/desk-spot.png` });
    // mid-curtain shot
    await p.evaluate((y) => window.scrollTo(0, y), Math.round(max - fh * 0.5));
    await p.mouse.move(10, 10);
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `${out}/desk-curtain-mid.png` });
  }
  if (vp.name === "tall") {
    // keyboard focus on a footer link must not stay hidden under the page
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(600);
    await p.locator('#site-footer nav a').first().focus();
    await p.waitForTimeout(900);
    r.tall.focusVisible = await p.evaluate(() => {
      const a = document.activeElement.getBoundingClientRect();
      return document.getElementById("main").getBoundingClientRect().bottom <= a.top;
    });
  }
  r[vp.name].errs = errs;
  await p.close();
}
console.log(JSON.stringify(r, null, 1));
await b.close();
