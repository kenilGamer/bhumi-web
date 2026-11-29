import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@/generated/prisma/client";
import { Card, EmptyState, PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { storageMode } from "@/lib/storage";
import { cn } from "@/lib/cn";
import { MediaEditor } from "./MediaEditor";
import { Uploader } from "./Uploader";

export const metadata: Metadata = { title: "Media library" };

const CATEGORIES = ["residential", "commercial", "kitchen", "living", "joinery", "team", "other"];

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string; filter?: string }> }) {
  await requireUser("media.edit");
  const sp = await searchParams;
  const category = CATEGORIES.includes(sp.category ?? "") ? sp.category : undefined;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const where: Prisma.MediaWhereInput = {
    ...(category ? { category } : {}),
    ...(sp.filter === "unverified" ? { provenance: "unverified" } : {}),
    ...(q ? { OR: [{ alt: { contains: q, mode: "insensitive" } }, { key: { contains: q, mode: "insensitive" } }] } : {}),
  };
  const rows = await db().media.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { serviceCovers: true, serviceGallery: true, projectCovers: true, projectGallery: true, testimonials: true, team: true } } },
  });
  const total = await db().media.count();

  return (
    <>
      <PageHeader title="Media library" description={`${total} images. Every image needs alt text; mark images “verified” once you've confirmed they're the studio's own work.`} />
      <Card title="Upload" className="mb-6">
        <Uploader />
        {storageMode() === "local" && <p className="mt-3 text-xs text-[#7a5a00]">Storage: local disk (development). Configure Cloudflare R2 before going live.</p>}
      </Card>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {[undefined, ...CATEGORIES].map((c) => (
          <Link
            key={c ?? "all"}
            href={c ? `/admin/media?category=${c}` : "/admin/media"}
            className={cn("rounded-full border px-3 py-1.5 text-sm", c === category && !sp.filter ? "border-ink bg-ink text-ivory" : "border-line bg-white hover:border-ink")}
          >
            {c ? c[0].toUpperCase() + c.slice(1) : "All"}
          </Link>
        ))}
        <Link href="/admin/media?filter=unverified" className={cn("rounded-full border px-3 py-1.5 text-sm", sp.filter === "unverified" ? "border-ink bg-ink text-ivory" : "border-line bg-white hover:border-ink")}>
          Unverified
        </Link>
        <form action="/admin/media" className="ml-auto">
          <input name="q" defaultValue={q} placeholder="Search alt text or key" aria-label="Search media" className="rounded-control border border-line bg-white px-3 py-1.5 text-sm" />
        </form>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No images here">Upload images or change the filter.</EmptyState>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {rows.map((m) => (
            <MediaEditor
              key={m.id}
              m={{
                id: m.id,
                key: m.key,
                url: m.url,
                width: m.width,
                height: m.height,
                alt: m.alt,
                caption: m.caption,
                category: m.category,
                kind: m.kind,
                focus: m.focus,
                provenance: m.provenance,
                watermark: m.watermark,
                uses: Object.values(m._count).reduce((a, b) => a + b, 0),
                uploaded: !!m.storageKey,
              }}
            />
          ))}
        </div>
      )}
    </>
  );
}
