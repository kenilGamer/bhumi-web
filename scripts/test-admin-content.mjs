// End-to-end CMS checks: admin edits → public website (cache-tag invalidation).
//   TEST_ADMIN_PASSWORD=… node scripts/test-admin-content.mjs [baseUrl]
import { config } from "dotenv";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import pg from "pg";
import { chromium } from "playwright-core";
import sharp from "sharp";

config({ path: ".env.local", quiet: true });
const base = process.argv[2] ?? "http://localhost:3400";
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const results = [];
const check = (name, ok, detail = "") => results.push({ name, ok: !!ok, detail });
const html = async (p) => (await fetch(base + p)).text();
const status = async (p) => (await fetch(base + p)).status;

// test image
const tmp = path.join(os.tmpdir(), "zztest-upload.jpg");
await sharp({ create: { width: 1600, height: 1000, channels: 3, background: "#b07a45" } }).jpeg().toFile(tmp);

const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.40" } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

try {
  await page.goto(`${base}/admin/login`);
  await page.getByLabel("Email").fill("zztest-owner@bhumi.test");
  await page.getByLabel("Password").fill(process.env.TEST_ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(`${base}/admin`);

  // ── Media upload + edit
  await page.goto(`${base}/admin/media`, { waitUntil: "networkidle" });
  await page.locator('input[type="file"]').setInputFiles(tmp);
  await page.getByText(/✓ zztest-upload-/).waitFor({ timeout: 20000 });
  const media = (await pool.query(`select id, key, url, width, "mimeType" from "Media" where key like 'zztest-upload-%' order by "createdAt" desc limit 1`)).rows[0];
  check("upload stored as WebP", media?.mimeType === "image/webp" && media.width === 1600, JSON.stringify(media));
  check("uploaded file served", (await fetch(base + media.url)).status === 200);
  await page.reload({ waitUntil: "networkidle" });
  const tile = page.locator("details", { has: page.locator(`img[src*="${encodeURIComponent(media.url).slice(0, 10)}"], img[alt="zztest upload"]`) }).first();
  await tile.locator("summary").click();
  await tile.getByLabel("Alt text").fill("ZZTEST oak sample board");
  await tile.getByRole("button", { name: "Save" }).click();
  await tile.getByText("Saved.").waitFor();
  check("alt text saved", (await pool.query(`select alt from "Media" where id=$1`, [media.id])).rows[0].alt === "ZZTEST oak sample board");

  // ── Project create → publish → unpublish
  await page.goto(`${base}/admin/projects/new`, { waitUntil: "networkidle" });
  await page.getByLabel("Project name").fill("ZZTEST Pavilion House");
  await page.getByLabel("Location").fill("Rajkot, Gujarat");
  await page.getByLabel("Property type").fill("Bungalow");
  await page.getByLabel("Area", { exact: true }).fill("3,200 sq ft");
  await page.getByLabel("Design style").fill("Warm minimal");
  await page.getByLabel("Year").fill("2026");
  await page.getByLabel("Summary").fill("A test project created by the automated admin check.");
  await page.getByLabel("Client requirements").fill("Calm bedrooms\nLots of storage");
  await page.getByLabel("Design concept").fill("Oak and plaster throughout, layered warm lighting.");
  await page.getByLabel("Material selection").fill("Oak veneer | Wardrobes\nLime plaster | Walls");
  await page.getByLabel("Execution details").fill("Factory-made joinery installed in two weeks.");
  await page.getByLabel("Final result").fill("A calm, consistent home.");
  await page.getByRole("button", { name: "Choose image" }).click();
  await page.getByRole("dialog").getByRole("button", { name: /ZZTEST oak sample board/ }).click();
  await page.getByRole("button", { name: "Add images" }).click();
  await page.getByRole("dialog").getByRole("button", { name: /ZZTEST oak sample board/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: /^Add 1 image/ }).click();
  await page.getByLabel("Space for image 1").fill("Living room");
  await page.getByLabel("Status").selectOption("PUBLISHED");
  await page.getByRole("button", { name: "Create project" }).click();
  await page.waitForURL(/\/admin\/projects\/[^/]+\?created=1/);
  check("project created", await page.getByText("Project created.").isVisible());
  check("published project live", (await status("/projects/zztest-pavilion-house")) === 200 && (await html("/projects/zztest-pavilion-house")).includes("ZZTEST Pavilion House"));
  check("project listed on /projects", (await html("/projects")).includes("ZZTEST Pavilion House"));

  await page.reload({ waitUntil: "networkidle" });
  await page.locator('select[name="status"]').selectOption("DRAFT");
  await page.getByRole("button", { name: "Save project" }).click();
  await page.getByText("Saved (not public).").waitFor();
  check("unpublished project hidden", !(await html("/projects")).includes("ZZTEST Pavilion House") && !(await html("/projects/zztest-pavilion-house")).includes("A calm, consistent home."));

  // ── Media in use can't be deleted
  await page.goto(`${base}/admin/media?q=ZZTEST`, { waitUntil: "networkidle" });
  const t2 = page.locator("details").first();
  await t2.locator("summary").click();
  await t2.getByRole("button", { name: "Delete image" }).click();
  check("in-use media protected", await t2.getByText(/In use in/).isVisible({ timeout: 5000 }).catch(() => false) || (await t2.getByText(/In use in/).waitFor().then(() => true, () => false)));

  // ── Services reorder reflected on /services
  const firstTwo = async () => {
    const h = await html("/services");
    const titles = [...h.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map((m) => m[1]);
    return titles.slice(0, 2);
  };
  const before = await firstTwo();
  await page.goto(`${base}/admin/services`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: `Move ${before[0]} down` }).click();
  await page.waitForTimeout(800);
  const after = await firstTwo();
  check("service order updates site", after[0] === before[1] && after[1] === before[0], `${before} → ${after}`);
  await page.getByRole("button", { name: `Move ${before[0]} up` }).click();
  await page.waitForTimeout(800);

  // ── Testimonial verified-only rule
  await page.goto(`${base}/admin/testimonials`, { waitUntil: "networkidle" });
  const add = page.locator("section", { hasText: "Add a testimonial" });
  await add.getByLabel("Quote", { exact: true }).fill("ZZTEST They listened, planned carefully and finished on time.");
  await add.getByLabel("Client name").fill("ZZTEST Client");
  await add.getByLabel("Status").selectOption("PUBLISHED");
  await add.getByRole("button", { name: "Add testimonial" }).click();
  await add.getByText(/hidden until marked verified/).waitFor();
  check("unverified testimonial not shown", !(await html("/")).includes("ZZTEST They listened"));
  await page.reload({ waitUntil: "networkidle" });
  const item = page.locator("details", { hasText: "ZZTEST Client" });
  await item.locator("summary").click();
  await item.getByLabel("Verified with the client").check();
  await item.getByRole("button", { name: "Save" }).click();
  await item.getByText("Saved and shown on the website.").waitFor();
  check("verified testimonial shown on homepage", (await html("/")).includes("ZZTEST They listened"));

  // ── Team profile on About page
  await page.goto(`${base}/admin/team`, { waitUntil: "networkidle" });
  const addTeam = page.locator("section", { hasText: "Add a team member" });
  await addTeam.getByLabel("Name", { exact: true }).fill("ZZTEST Designer");
  await addTeam.getByLabel("Role", { exact: true }).fill("Principal Designer");
  await addTeam.getByLabel("Status").selectOption("PUBLISHED");
  await addTeam.getByRole("button", { name: "Add team member" }).click();
  await addTeam.getByText(/Saved and shown/).waitFor();
  check("team member on About page", (await html("/about")).includes("ZZTEST Designer"));
} catch (e) {
  check("unexpected failure", false, e.message.split("\n")[0]);
  await page.screenshot({ path: path.join(os.tmpdir(), "zztest-cms-failure.png"), fullPage: true }).catch(() => {});
} finally {
  await pool.query(`delete from "Project" where slug like 'zztest%'`);
  await pool.query(`delete from "Testimonial" where name like 'ZZTEST%'`);
  await pool.query(`delete from "TeamMember" where name like 'ZZTEST%'`);
  const files = (await pool.query(`select "storageKey" from "Media" where key like 'zztest-upload-%'`)).rows;
  await pool.query(`delete from "Media" where key like 'zztest-upload-%'`);
  for (const f of files) if (f.storageKey?.startsWith("local:")) await fs.rm(path.join("storage", "uploads", f.storageKey.slice(6)), { force: true });
  await pool.end();
  await browser.close();
}

for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.ok || !r.detail ? "" : `  — ${r.detail}`}`);
if (errors.length) console.log("page errors:", errors);
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
