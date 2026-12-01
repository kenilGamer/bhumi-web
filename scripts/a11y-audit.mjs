// Accessibility audit (axe-core, WCAG 2.1 A/AA) of every public page at
// desktop and mobile widths, after scrolling so reveals have run.
//   node scripts/a11y-audit.mjs [baseUrl]
import { createRequire } from "node:module";
import fs from "node:fs";
import { chromium } from "playwright-core";

const require = createRequire(import.meta.url);
const axeSource = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const base = process.argv[2] ?? "http://localhost:3600";
const DIALOG = "/ [Explore in 3D open]";
const paths = ["/", DIALOG, "/projects", "/projects/nexus-villa", "/services", "/services/modular-kitchen", "/about", "/process", "/insights", "/insights/layering-light-at-home", "/contact", "/privacy-policy", "/does-not-exist", "/admin/login"];

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"], // WebGL for the 3D dialog
});
let total = 0;
for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  const page = await browser.newPage({ viewport: vp, reducedMotion: "reduce" });
  for (const p of paths) {
    await page.goto(base + (p === DIALOG ? "/" : p), { waitUntil: "networkidle" });
    if (p === DIALOG) {
      await page.getByRole("button", { name: "Explore in 3D" }).click();
      await page.locator("dialog[open] [data-explore-ready]").waitFor({ timeout: 20000 });
    } else await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 40));
      }
      window.scrollTo(0, 0);
    });
    await page.addScriptTag({ content: axeSource });
    const result = await page.evaluate(async () =>
      // @ts-expect-error injected
      window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"] } }),
    );
    const v = result.violations.filter((x) => x.impact !== "minor");
    total += v.length;
    console.log(`${vp.width}px ${p}: ${v.length ? "" : "ok"}`);
    for (const x of v) console.log(`   [${x.impact}] ${x.id} — ${x.help} (${x.nodes.length}): ${x.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ").slice(0, 300)}`);
  }
  await page.close();
}
await browser.close();
console.log(`\n${total} violation groups`);
process.exit(total ? 1 : 0);
