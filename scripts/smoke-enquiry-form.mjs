// Browser test of the contact-page enquiry form.
//   node scripts/smoke-enquiry-form.mjs <outDir> [baseUrl]
import { config } from "dotenv";
import pg from "pg";
import { chromium } from "playwright-core";

config({ path: ".env.local", quiet: true });
const out = process.argv[2];
const base = process.argv[3] ?? "http://localhost:3000";
const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const r = {};
for (const vp of [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
]) {
  const p = await b.newPage({ viewport: vp, extraHTTPHeaders: { "x-forwarded-for": `192.0.2.${vp.width % 250}` } });
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 200)));
  await p.goto(`${base}/contact?utm_source=instagram&utm_campaign=winter`, { waitUntil: "networkidle" });
  const form = p.locator("#enquiry form");
  await form.scrollIntoViewIfNeeded();

  // empty submit → errors + focus on first invalid field
  await p.getByRole("button", { name: "Send enquiry" }).click();
  await p.waitForTimeout(300);
  r[`${vp.name}.errorsShown`] = await form.locator('[aria-invalid="true"]').count();
  r[`${vp.name}.focusOnName`] = await p.evaluate(() => document.activeElement?.getAttribute("name"));
  await p.screenshot({ path: `${out}/form-errors-${vp.name}.png`, fullPage: false });

  // fill + submit
  await p.getByLabel("Full name").fill(`ZZTEST Form ${vp.name}`);
  await p.getByLabel("Phone number").fill("09909858710");
  await p.getByRole("textbox", { name: /^Email/ }).fill("ravi@example.com");
  await form.getByText("Modular Kitchen", { exact: true }).click();
  await p.getByLabel("Property type").selectOption("bungalow");
  await p.getByLabel("Project location").fill("150 Feet Ring Road, Rajkot");
  await p.getByLabel("Approximate area (sq ft)").fill("2400");
  await p.getByLabel("Budget range").selectOption("25-50l");
  await p.getByLabel("Expected start").selectOption("asap");
  await p.getByLabel("Project description").fill("New bungalow — kitchen, living and three bedrooms.");
  await p.getByRole("checkbox").check();
  await p.waitForTimeout(2600); // real people take longer than the anti-bot threshold
  await p.getByRole("button", { name: "Send enquiry" }).click();
  await p.getByText("Enquiry received").waitFor({ timeout: 10000 });
  r[`${vp.name}.reference`] = await p.locator("text=/BHM-\\d{6}-\\w{4}/").first().innerText();
  r[`${vp.name}.whatsappHref`] = (await p.getByRole("link", { name: /Continue on WhatsApp/ }).getAttribute("href"))?.slice(0, 60);
  await p.screenshot({ path: `${out}/form-success-${vp.name}.png`, fullPage: false });
  r[`${vp.name}.errors`] = errs;
  await p.close();
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const { rows } = await pool.query(`select reference, phone, "projectType", source, campaign, "landingPage" from "Lead" where "fullName" like 'ZZTEST Form%'`);
r.stored = rows;
await pool.query(`delete from "Lead" where "fullName" like 'ZZTEST%'`);
await pool.end();
console.log(JSON.stringify(r, null, 2));
await b.close();
