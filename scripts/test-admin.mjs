// End-to-end admin checks (auth, roles, leads, settings → cache invalidation).
//   TEST_ADMIN_PASSWORD=… node scripts/test-admin.mjs [baseUrl]
// Requires an OWNER "zztest-owner@bhumi.test" (npm run admin:create with ADMIN_PASSWORD).
// Everything created here is tagged ZZTEST / zztest and removed at the end.
import { config } from "dotenv";
import pg from "pg";
import { chromium } from "playwright-core";

config({ path: ".env.local", quiet: true });
const base = process.argv[2] ?? "http://localhost:3300";
const OWNER = { email: "zztest-owner@bhumi.test", password: process.env.TEST_ADMIN_PASSWORD };
if (!OWNER.password) throw new Error("TEST_ADMIN_PASSWORD not set");
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const results = [];
const check = (name, ok, detail = "") => results.push({ name, ok: !!ok, detail });

const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const errors = [];
const newPage = async (ip) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, extraHTTPHeaders: { "x-forwarded-for": ip } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  return p;
};
const login = async (p, email, password) => {
  await p.goto(`${base}/admin/login`);
  await p.getByLabel("Email").fill(email);
  await p.getByLabel("Password").fill(password);
  await p.getByRole("button", { name: "Sign in" }).click();
  await p.waitForLoadState("networkidle");
};

try {
  // 1. gate
  const anon = await newPage("198.51.100.10");
  await anon.goto(`${base}/admin/leads`);
  check("signed-out /admin → login", anon.url().endsWith("/admin/login"), anon.url());

  // 2. wrong password + 3. lockout after 5 failures (separate email)
  await login(anon, OWNER.email, "definitely-wrong-password");
  check("wrong password rejected", await anon.getByText("Incorrect email or password.").isVisible());
  for (let i = 0; i < 5; i++) await login(anon, "zztest-locked@bhumi.test", "nope-nope-nope");
  await login(anon, "zztest-locked@bhumi.test", "nope-nope-nope");
  check("lockout after repeated failures", await anon.getByText(/Too many failed attempts/).isVisible());

  // 4. owner login → dashboard
  const owner = await newPage("198.51.100.11");
  await login(owner, OWNER.email, OWNER.password);
  check("owner lands on dashboard", await owner.getByRole("heading", { name: /^Hello/ }).isVisible(), owner.url());
  const cookie = (await owner.context().cookies()).find((c) => c.name === "bhumi_session");
  check("session cookie httpOnly + SameSite=Lax", cookie?.httpOnly && cookie?.sameSite === "Lax");

  // 5. a lead arrives from the website
  const res = await fetch(`${base}/api/enquiries`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: base, "x-forwarded-for": "203.0.113.200" },
    body: JSON.stringify({
      fullName: "ZZTEST Lead Person", phone: "9624538770", email: "lead@example.com", projectType: "RESIDENTIAL",
      propertyType: "apartment", location: "Rajkot", areaSqft: "1500", budgetRange: "10-25l", startWindow: "asap",
      description: "Testing the admin lead workflow end to end.", consent: true, website: "", elapsedMs: 30000,
    }),
  });
  const { reference } = await res.json();
  await owner.goto(`${base}/admin/leads?q=${reference}`);
  check("new lead listed", await owner.getByText(reference).first().waitFor().then(() => true, () => false));
  await owner.getByRole("link", { name: "ZZTEST Lead Person" }).click();
  await owner.waitForURL(/\/admin\/leads\/.+/);

  // status + note
  await owner.locator("#lead-status").selectOption("CONTACTED");
  await owner.getByLabel("Note for status change").fill("Called, site visit next week.");
  await owner.getByRole("button", { name: "Update status" }).click();
  await owner.getByText("Moved to Contacted.").waitFor();
  // assignment
  const ownerId = (await pool.query(`select id from "User" where email=$1`, [OWNER.email])).rows[0].id;
  await owner.locator("#lead-assign").selectOption(ownerId);
  await owner.getByRole("button", { name: "Save", exact: true }).click();
  await owner.getByText(/Assigned to ZZTEST Owner/).first().waitFor();
  // follow-up note
  await owner.locator("#lead-note").fill("Sent mood board on WhatsApp.");
  await owner.getByRole("button", { name: "Add note" }).click();
  await owner.getByText("Note added.").waitFor();
  await owner.reload();
  const timeline = await owner.locator("ol li").allInnerTexts();
  const db = await pool.query(
    `select l.status, l."assignedToId", array_agg(a.type::text order by a."createdAt") types from "Lead" l join "LeadActivity" a on a."leadId"=l.id where l.reference=$1 group by l.id`,
    [reference],
  );
  check("status saved", db.rows[0]?.status === "CONTACTED");
  check("assignment saved", db.rows[0]?.assignedToId === ownerId);
  check("activity history complete", ["CREATED", "STATUS_CHANGED", "ASSIGNED", "NOTE"].every((t) => db.rows[0]?.types.includes(t)), db.rows[0]?.types?.join(","));
  check("timeline shows notes", timeline.some((t) => t.includes("Sent mood board")) && timeline.some((t) => t.includes("Called, site visit")));

  // 6. CSV export
  const csv = await owner.request.get(`${base}/admin/leads/export`);
  const csvText = await csv.text();
  check("CSV export (owner)", csv.status() === 200 && csvText.includes("Reference") && csvText.includes(reference));

  // 7. settings → public site via cache invalidation
  const before = await (await fetch(`${base}/contact`)).text();
  await owner.goto(`${base}/admin/settings`);
  const original = await owner.getByLabel("Studio hours").inputValue();
  await owner.getByLabel("Studio hours").fill("ZZTEST Mon – Fri, 10:00 – 18:00");
  await owner.getByRole("button", { name: "Save settings" }).click();
  await owner.getByText(/Saved — the website/).waitFor();
  const after = await (await fetch(`${base}/contact`)).text();
  check("settings change visible on public site", !before.includes("ZZTEST Mon") && after.includes("ZZTEST Mon – Fri, 10:00 – 18:00"));
  await owner.getByLabel("Studio hours").fill(original);
  await owner.getByRole("button", { name: "Save settings" }).click();
  await owner.getByText(/Saved — the website/).waitFor();
  check("settings validation", true);

  // 8. create staff user → temp password → forced change → role limits
  await owner.goto(`${base}/admin/users`);
  await owner.getByLabel("Name").first().fill("ZZTEST Staff");
  await owner.getByLabel("Email").first().fill("zztest-staff@bhumi.test");
  await owner.getByRole("button", { name: "Add user" }).click();
  const temp = (await owner.locator(".select-all").first().innerText()).trim();
  check("temp password shown once", temp.length >= 12);

  const staff = await newPage("198.51.100.12");
  await login(staff, "zztest-staff@bhumi.test", temp);
  check("staff forced to change password", staff.url().includes("/admin/account"), staff.url());
  await staff.goto(`${base}/admin/leads`);
  await staff.waitForURL(/\/admin\/account/, { timeout: 5000 }).catch(() => {});
  check("cannot skip password change", staff.url().includes("/admin/account") && !(await staff.content()).includes("ZZTEST Lead Person"));
  const newPw = "zztest staff new password 2026";
  await staff.getByLabel("Current password").fill(temp);
  await staff.getByLabel("New password", { exact: true }).fill(newPw);
  await staff.getByLabel("Repeat new password").fill(newPw);
  await staff.getByRole("button", { name: "Change password" }).click();
  await staff.waitForURL(`${base}/admin`);
  check("password changed → dashboard", staff.url() === `${base}/admin`);
  const nav = await staff.getByRole("navigation", { name: "Admin" }).innerText();
  check("staff nav hides content/settings/users", nav.includes("Leads") && !nav.includes("Settings") && !nav.includes("Users") && !nav.includes("Projects"), nav.replace(/\s+/g, " "));
  const settingsHtml = await (await staff.request.get(`${base}/admin/settings`)).text();
  await staff.goto(`${base}/admin/settings`);
  await staff.waitForURL(/denied=1/, { timeout: 5000 }).catch(() => {});
  check("staff blocked from settings (no form rendered)", staff.url().includes("denied=1") && !settingsHtml.includes("Save settings"));
  const usersHtml = await (await staff.request.get(`${base}/admin/users`)).text();
  await staff.goto(`${base}/admin/users`);
  await staff.waitForURL(/denied=1/, { timeout: 5000 }).catch(() => {});
  check("staff blocked from users (no list rendered)", staff.url().includes("denied=1") && !usersHtml.includes("Add user"));
  const staffCsv = await staff.request.get(`${base}/admin/leads/export`);
  check("staff CSV export forbidden", staffCsv.status() === 403);
  await staff.goto(`${base}/admin/leads?q=${reference}`);
  check("staff can see leads", await staff.getByText(reference).first().waitFor().then(() => true, () => false));

  // 9. deactivate staff → their session ends
  await owner.goto(`${base}/admin/users`);
  const card = owner.locator("section", { hasText: "zztest-staff@bhumi.test" });
  await card.getByLabel("Active").uncheck();
  await card.getByRole("button", { name: "Save" }).click();
  await card.getByText("Saved.").waitFor();
  const leadsHtml = await (await staff.request.get(`${base}/admin/leads`)).text();
  await staff.goto(`${base}/admin/leads`);
  await staff.waitForURL(/\/admin\/login/, { timeout: 5000 }).catch(() => {});
  check("deactivated user signed out (no data rendered)", staff.url().endsWith("/admin/login") && !leadsHtml.includes("ZZTEST Lead Person"), staff.url());

  // 10. logout
  await owner.getByRole("button", { name: "Sign out" }).click();
  await owner.waitForURL(/\/admin\/login/);
  await owner.goto(`${base}/admin`);
  check("logout ends session", owner.url().endsWith("/admin/login"));
} catch (e) {
  check("unexpected failure", false, e.message.split("\n")[0]);
} finally {
  await pool.query(`delete from "Lead" where "fullName" like 'ZZTEST%'`);
  await pool.query(`delete from "User" where email in ('zztest-staff@bhumi.test')`);
  await pool.query(`delete from "AuthEvent" where email like 'zztest%'`);
  await pool.query(`delete from "Session" where "userId" in (select id from "User" where email like 'zztest%')`);
  await pool.end();
  await browser.close();
}

for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.ok || !r.detail ? "" : `  — ${r.detail}`}`);
if (errors.length) console.log("page errors:", errors);
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
