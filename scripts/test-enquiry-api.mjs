// End-to-end checks for POST /api/enquiries against a running server + database.
//   node scripts/test-enquiry-api.mjs [baseUrl]
// Test rows are tagged (fullName starts with "ZZTEST") and deleted at the end.
import { config } from "dotenv";
import pg from "pg";

config({ path: ".env.local", quiet: true });
const base = process.argv[2] ?? "http://localhost:3000";
const url = `${base}/api/enquiries`;
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

let n = 0;
const ip = () => `203.0.113.${(n += 1)}`; // TEST-NET-3, unique per case
const valid = (over = {}) => ({
  fullName: "ZZTEST Asha Patel",
  phone: "96245 38770",
  email: "Asha@Example.com",
  projectType: "RESIDENTIAL",
  propertyType: "apartment",
  location: "Kalawad Road, Rajkot",
  areaSqft: "1800",
  budgetRange: "10-25l",
  startWindow: "1-3-months",
  description: "3BHK apartment, full interiors with modular kitchen and wardrobes.",
  consent: true,
  website: "",
  elapsedMs: 45000,
  attribution: { source: "google", medium: "cpc", campaign: "rajkot-interiors", landingPage: "/services/modular-kitchen" },
  ...over,
});
const post = (body, headers = {}) =>
  fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", origin: base, "x-forwarded-for": ip(), ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

const results = [];
const check = (name, cond, detail = "") => results.push({ name, ok: !!cond, detail });

// 1. valid submission
let res = await post(valid());
let data = await res.json();
check("valid → 201 + reference", res.status === 201 && /^BHM-\d{6}-[0-9A-HJKMNP-TV-Z]{4}$/.test(data.reference ?? ""), JSON.stringify(data));
const reference = data.reference;

// 2. stored correctly (normalised phone/email, consent, attribution, ipHash, CREATED activity)
const { rows } = await pool.query(
  `select l.*, (select count(*) from "LeadActivity" a where a."leadId" = l.id and a.type = 'CREATED') as created
   from "Lead" l where reference = $1`,
  [reference],
);
const lead = rows[0];
check("row saved", !!lead);
check("phone normalised to E.164", lead?.phone === "+919624538770", lead?.phone);
check("email lowercased", lead?.email === "asha@example.com", lead?.email);
check("area stored as int", lead?.areaSqft === 1800, String(lead?.areaSqft));
check("status NEW", lead?.status === "NEW");
check("consent recorded", lead?.consentGiven === true && !!lead?.consentAt && lead?.consentVersion === "2026-11-v1");
check("attribution stored", lead?.source === "google" && lead?.campaign === "rajkot-interiors" && lead?.landingPage === "/services/modular-kitchen");
check("ip stored only as hash", /^[a-f0-9]{64}$/.test(lead?.ipHash ?? ""), lead?.ipHash);
check("CREATED activity", Number(lead?.created) === 1);

// 3. notifications recorded after response (SMTP not configured in dev → EMAIL_FAILED, logged)
await new Promise((r) => setTimeout(r, 1500));
const acts = await pool.query(`select type, message from "LeadActivity" where "leadId" = $1 order by "createdAt"`, [lead?.id]);
check("notification outcome recorded (studio + customer)", acts.rows.filter((a) => a.type.startsWith("EMAIL_")).length === 2, acts.rows.map((a) => a.type).join(","));

// 4. validation errors
res = await post(valid({ phone: "12345", email: "not-an-email", description: "short", consent: false, projectType: "" }));
data = await res.json();
check(
  "invalid → 422 with field errors",
  res.status === 422 && data.fields?.phone && data.fields?.email && data.fields?.description && data.fields?.consent && data.fields?.projectType,
  JSON.stringify(data.fields),
);
check("international phone accepted", (await post(valid({ phone: "+44 20 7946 0958", fullName: "ZZTEST Intl" }))).status === 201);

// 5. spam: honeypot + too fast → fake success, nothing stored
res = await post(valid({ website: "http://spam.example", fullName: "ZZTEST Honeypot" }));
data = await res.json();
check("honeypot → 200 without reference", res.status === 200 && data.reference === null);
res = await post(valid({ elapsedMs: 800, fullName: "ZZTEST Fast" }));
data = await res.json();
check("too-fast → 200 without reference", res.status === 200 && data.reference === null);
const spamRows = await pool.query(`select count(*) from "Lead" where "fullName" in ('ZZTEST Honeypot','ZZTEST Fast')`);
check("spam not stored", Number(spamRows.rows[0].count) === 0);

// 6. request guards
check("cross-origin → 403", (await post(valid(), { origin: "https://evil.example" })).status === 403);
check(
  "wrong content-type → 415",
  (await fetch(url, { method: "POST", headers: { "content-type": "text/plain", origin: base }, body: "x" })).status === 415,
);
check("oversized → 413", (await post(JSON.stringify({ pad: "x".repeat(20_000) }))).status === 413);
check("bad JSON → 400", (await post("{nope")).status === 400);
check("GET not allowed → 405", (await fetch(url)).status === 405);

// 7. burst rate limit: 4 quick submissions from one IP → 4th is 429
const sameIp = { "x-forwarded-for": "198.51.100.77" };
const codes = [];
for (let i = 0; i < 4; i++) codes.push((await post(valid({ fullName: `ZZTEST Burst ${i}` }), sameIp)).status);
check("burst limit → 429 on 4th", codes.slice(0, 3).every((c) => c === 201) && codes[3] === 429, codes.join(","));

// cleanup
await pool.query(`delete from "Lead" where "fullName" like 'ZZTEST%'`);
await pool.end();

for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.ok || !r.detail ? "" : `  — ${r.detail}`}`);
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
