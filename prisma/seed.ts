/**
 * Seed: loads the site's initial content into the database.
 *
 *   npx prisma db seed
 *
 * Idempotent and non-destructive: every record is created only if it does not
 * exist yet (matched by key/slug), so re-running never overwrites edits made
 * in the admin. Sources live in prisma/seed-data.
 *
 * `--if-empty` (used by the Vercel build) seeds only a database that has never
 * been seeded (no settings row), so content the studio later deletes in the
 * admin is not brought back by the next deploy.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { config } from "dotenv";
import { PrismaClient, type MediaKind } from "../src/generated/prisma/client";
import legacyMedia from "./seed-data/legacy-media.json";
import { projects } from "./seed-data/projects";
import { services } from "./seed-data/services";
import { siteDefaults } from "./seed-data/site";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

type LegacyMedia = {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  category: string;
  kind: string;
  focus: string;
  watermark: string | null;
  provenance: string;
  origin: string;
};

const KIND: Record<string, MediaKind> = { "site-photo": "PHOTO", render: "RENDER", placeholder: "PLACEHOLDER" };

async function main() {
  if (process.argv.includes("--if-empty") && (await prisma.siteSettings.findUnique({ where: { id: 1 } }))) {
    console.log("seed: database already seeded, skipping");
    return;
  }

  // Settings
  await prisma.siteSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1, ...siteDefaults } });

  // Media
  const mediaRows = [
    ...(legacyMedia as LegacyMedia[]).map((m) => ({
      key: m.id,
      url: m.src,
      width: m.width,
      height: m.height,
      alt: m.alt,
      category: m.category,
      kind: KIND[m.kind] ?? "PHOTO",
      focus: m.focus,
      watermark: Boolean(m.watermark),
      provenance: m.provenance,
      origin: m.origin,
      mimeType: "image/jpeg",
    })),
    {
      key: "pavilion-concept",
      url: "/media/hero/pavilion-concept.webp",
      width: 1524,
      height: 810,
      alt: "Concept visualisation: a curved white pavilion with fluted oak edges and full-height glazing",
      category: "residential",
      kind: "RENDER" as MediaKind,
      focus: "50% 50%",
      watermark: false,
      provenance: "verified",
      origin: "Supplied by the studio (concept visualisation)",
      mimeType: "image/webp",
    },
  ];
  await prisma.media.createMany({ data: mediaRows, skipDuplicates: true });
  const media = new Map((await prisma.media.findMany({ select: { id: true, key: true } })).map((m) => [m.key, m.id]));
  const mediaId = (key: string) => {
    const id = media.get(key);
    if (!id) throw new Error(`seed: unknown media key ${key}`);
    return id;
  };

  // Project categories
  const categories = ["Residential", "Commercial", "Kitchen"];
  for (const [i, name] of categories.entries()) {
    await prisma.projectCategory.upsert({
      where: { slug: name.toLowerCase() },
      update: {},
      create: { slug: name.toLowerCase(), name, sortOrder: i },
    });
  }
  const cat = new Map((await prisma.projectCategory.findMany()).map((c) => [c.name, c.id]));

  // Services
  for (const [i, s] of services.entries()) {
    const exists = await prisma.service.findUnique({ where: { slug: s.slug }, select: { id: true } });
    if (exists) continue;
    await prisma.service.create({
      data: {
        slug: s.slug,
        title: s.title,
        icon: s.icon,
        short: s.short,
        intro: s.intro,
        status: "PUBLISHED",
        sortOrder: i,
        imageId: mediaId(s.image),
        includes: s.includes,
        idealFor: s.idealFor,
        deliverables: s.deliverables,
        relatedCategories: s.relatedCategories,
        gallery: { create: s.gallery.map((key, j) => ({ mediaId: mediaId(key), sortOrder: j })) },
      },
    });
  }

  // Projects (all sample data until the studio supplies real projects)
  for (const [i, p] of projects.entries()) {
    const exists = await prisma.project.findUnique({ where: { slug: p.slug }, select: { id: true } });
    if (exists) continue;
    await prisma.project.create({
      data: {
        slug: p.slug,
        title: p.title,
        isSample: p.sample,
        featured: p.featured,
        status: "PUBLISHED",
        publishedAt: new Date(),
        sortOrder: i,
        categoryId: cat.get(p.category)!,
        location: p.location,
        propertyType: p.propertyType,
        area: p.area,
        style: p.style,
        year: p.year,
        summary: p.summary,
        coverId: mediaId(p.cover),
        requirements: p.requirements,
        concept: p.concept,
        materials: p.materials,
        execution: p.execution,
        result: p.result,
        services: p.services,
        images: {
          create: p.gallery.map((g, j) => ({ mediaId: mediaId(g.media), space: g.space, caption: g.caption ?? null, sortOrder: j })),
        },
      },
    });
  }

  const counts = {
    media: await prisma.media.count(),
    services: await prisma.service.count(),
    projects: await prisma.project.count(),
    categories: await prisma.projectCategory.count(),
  };
  console.log("seeded", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
