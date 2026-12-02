// Prisma CLI configuration. Prisma 7 does not read .env files itself, so the
// same files Next.js uses are loaded here (.env.local wins over .env).
import { config } from "dotenv";
import { defineConfig } from "prisma/config";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

// `prisma generate` needs no database, so a missing DATABASE_URL must not
// fail the config (it does with `env()`, which broke CI/Vercel builds).
// Commands that do connect (migrate, db seed) still error clearly without it.
const url = process.env.DATABASE_URL;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  ...(url ? { datasource: { url } } : {}),
});
