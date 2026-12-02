import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Media } from "@/generated/prisma/client";
import { site as staticSite } from "@/content/site";
import { db } from "@/lib/db";
import { TAGS } from "./tags";
import type {
  MediaAsset,
  ProjectDetail,
  ProjectSummary,
  ServiceDetail,
  ServiceIcon,
  ServiceSummary,
  SiteInfo,
  TeamMemberView,
  TestimonialView,
} from "./types";

/*
 * Public content queries. Every function is a `"use cache"` function tagged
 * with the content it reads and kept indefinitely (`cacheLife("max")`): pages
 * stay statically prerendered, and the admin expires the matching tags with
 * updateTag() whenever something changes. Only PUBLISHED records are returned.
 */

const pad = (n: number) => String(n).padStart(2, "0");

export function toAsset(m: Media): MediaAsset {
  return {
    id: m.id,
    key: m.key,
    src: m.url,
    width: m.width,
    height: m.height,
    alt: m.alt,
    focus: m.focus,
    caption: m.caption,
    category: m.category,
    kind: m.kind,
    watermark: m.watermark,
    provenance: m.provenance,
  };
}

const asset = (m: Media | null | undefined) => (m ? toAsset(m) : null);

// ─── Settings ────────────────────────────────────────────────────────────────

function phoneLink(e164: string): { display: string; href: string } {
  const d = e164.replace(/[^\d+]/g, "");
  const m = d.match(/^\+91(\d{5})(\d{5})$/);
  return { display: m ? `+91 ${m[1]} ${m[2]}` : d, href: `tel:${d}` };
}

export async function getSettings(): Promise<SiteInfo> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.settings);
  const s = await db().siteSettings.findUnique({ where: { id: 1 } });
  // No settings row yet (fresh database, before seeding): fall back to the
  // static config, filling the fields only the database provides.
  if (!s) {
    return {
      ...staticSite,
      location: { ...staticSite.location, addressLine: null },
      social: [...staticSite.social],
      seo: { title: null, description: null },
    };
  }
  const wa = s.whatsapp.replace(/\D/g, "");
  return {
    name: s.businessName,
    shortName: s.businessName.split(/\s+/)[0],
    tagline: s.tagline,
    description: s.description,
    url: staticSite.url,
    locale: staticSite.locale,
    location: {
      ...staticSite.location,
      addressLine: s.addressLine,
      city: s.city,
      region: s.region,
      country: s.country,
    },
    contact: {
      phonePrimary: phoneLink(s.phonePrimary),
      phoneSecondary: s.phoneSecondary ? phoneLink(s.phoneSecondary) : null,
      whatsapp: { number: wa, href: `https://wa.me/${wa}` },
      email: s.email,
      hours: s.hours,
    },
    social: (s.socials as { label: string; href: string }[]) ?? [],
    seo: { title: s.seoTitle, description: s.seoDescription },
  };
}

// ─── Media ───────────────────────────────────────────────────────────────────

export async function getMediaByKey(key: string): Promise<MediaAsset | null> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.media);
  return asset(await db().media.findUnique({ where: { key } }));
}

export async function listMediaAssets(): Promise<MediaAsset[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.media);
  return (await db().media.findMany({ orderBy: [{ category: "asc" }, { key: "asc" }] })).map(toAsset);
}

// ─── Services ────────────────────────────────────────────────────────────────

const serviceInclude = { image: true } as const;

export async function getServices(): Promise<ServiceSummary[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.services, TAGS.media);
  const rows = await db().service.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    include: serviceInclude,
  });
  return rows.map((s, i) => ({
    slug: s.slug,
    index: pad(i + 1),
    title: s.title,
    icon: s.icon as ServiceIcon,
    short: s.short,
    image: asset(s.image),
  }));
}

export async function getService(slug: string): Promise<ServiceDetail | null> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.services, TAGS.media);
  const all = await getServices();
  const index = all.findIndex((s) => s.slug === slug);
  if (index === -1) return null;
  const s = await db().service.findUnique({
    where: { slug },
    include: { image: true, gallery: { include: { media: true }, orderBy: { sortOrder: "asc" } } },
  });
  if (!s) return null;
  return {
    ...all[index],
    intro: s.intro,
    includes: (s.includes as { title: string; text: string }[]) ?? [],
    idealFor: s.idealFor,
    deliverables: s.deliverables,
    relatedCategories: s.relatedCategories,
    gallery: s.gallery.map((g) => toAsset(g.media)),
    seoTitle: s.seoTitle,
    seoDescription: s.seoDescription,
  };
}

// ─── Projects ────────────────────────────────────────────────────────────────

export async function getProjectCategories(): Promise<string[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.projects);
  return (await db().projectCategory.findMany({ orderBy: { sortOrder: "asc" } })).map((c) => c.name);
}

export async function getProjects(): Promise<ProjectSummary[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.projects, TAGS.media);
  const rows = await db().project.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { publishedAt: "desc" }],
    include: {
      category: true,
      cover: true,
      images: { include: { media: true }, orderBy: { sortOrder: "asc" }, take: 2 },
    },
  });
  return rows.map((p) => ({
    slug: p.slug,
    title: p.title,
    sample: p.isSample,
    featured: p.featured,
    category: p.category.name,
    location: p.location,
    propertyType: p.propertyType,
    style: p.style,
    cover: asset(p.cover),
    alternate: asset(p.images.find((i) => i.mediaId !== p.coverId)?.media),
  }));
}

export async function getProject(slug: string): Promise<ProjectDetail | null> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.projects, TAGS.media);
  const p = await db().project.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { category: true, cover: true, images: { include: { media: true }, orderBy: { sortOrder: "asc" } } },
  });
  if (!p) return null;
  return {
    slug: p.slug,
    title: p.title,
    sample: p.isSample,
    featured: p.featured,
    category: p.category.name,
    location: p.location,
    propertyType: p.propertyType,
    style: p.style,
    cover: asset(p.cover),
    alternate: asset(p.images.find((i) => i.mediaId !== p.coverId)?.media),
    area: p.area,
    year: p.year,
    summary: p.summary,
    requirements: p.requirements,
    concept: p.concept,
    materials: (p.materials as { name: string; use: string }[]) ?? [],
    gallery: p.images.map((i) => ({ media: toAsset(i.media), space: i.space, caption: i.caption })),
    execution: p.execution,
    result: p.result,
    services: p.services,
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
  };
}

// ─── Testimonials & team ─────────────────────────────────────────────────────

export async function getTestimonials(): Promise<TestimonialView[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.testimonials, TAGS.media);
  const rows = await db().testimonial.findMany({
    where: { status: "PUBLISHED", verified: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: { photo: true },
  });
  return rows.map((t) => ({ id: t.id, quote: t.quote, name: t.name, project: t.project, photo: asset(t.photo) }));
}

export async function getTeam(): Promise<TeamMemberView[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.team, TAGS.media);
  const rows = await db().teamMember.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { photo: true },
  });
  return rows.map((t) => ({ id: t.id, name: t.name, role: t.role, bio: t.bio, photo: asset(t.photo) }));
}

export async function getServiceDetails(): Promise<ServiceDetail[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.services, TAGS.media);
  const all = await getServices();
  const details = await Promise.all(all.map((s) => getService(s.slug)));
  return details.filter((d): d is ServiceDetail => d !== null);
}
