/**
 * Create (or reset) an admin user from the command line.
 *
 *   npm run admin:create -- --email owner@example.com --name "Owner Name" [--role OWNER]
 *
 * Prints a one-time temporary password; the user must change it at first
 * sign-in. Set ADMIN_PASSWORD in the environment to choose it yourself.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { config } from "dotenv";
import { randomBytes, scrypt as scryptCb } from "node:crypto";
import { promisify } from "node:util";
import { PrismaClient } from "../src/generated/prisma/client";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number, opts: object) => Promise<Buffer>;
// Must match src/lib/auth/password.ts
async function hashPassword(password: string) {
  const N = 1 << 15;
  const salt = randomBytes(16);
  const key = await scrypt(password.normalize("NFKC"), salt, 64, { N, r: 8, p: 1, maxmem: 128 * N * 8 * 2 });
  return ["scrypt", N, 8, 1, salt.toString("base64url"), key.toString("base64url")].join("$");
}

function arg(name: string) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

async function main() {
  const email = arg("email")?.toLowerCase().trim();
  const name = arg("name")?.trim();
  const role = (arg("role") ?? "OWNER").toUpperCase() as "OWNER" | "ADMIN" | "STAFF";
  if (!email || !name || !["OWNER", "ADMIN", "STAFF"].includes(role)) {
    console.error('Usage: npm run admin:create -- --email you@example.com --name "Your Name" [--role OWNER|ADMIN|STAFF]');
    process.exit(1);
  }
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const password = process.env.ADMIN_PASSWORD ?? Array.from(randomBytes(16), (b) => alphabet[b % alphabet.length]).join("");
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
  const passwordHash = await hashPassword(password);
  const user = await prisma.user.upsert({
    where: { email },
    update: { name, role, passwordHash, active: true, mustChangePassword: !process.env.ADMIN_PASSWORD },
    create: { email, name, role, passwordHash, mustChangePassword: !process.env.ADMIN_PASSWORD },
  });
  await prisma.session.deleteMany({ where: { userId: user.id } });
  await prisma.$disconnect();
  console.log(`\n${role} ready: ${email}`);
  if (!process.env.ADMIN_PASSWORD) console.log(`Temporary password (shown once): ${password}\nYou'll be asked to change it at first sign-in.\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
