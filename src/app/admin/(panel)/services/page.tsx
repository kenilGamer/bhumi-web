import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ButtonLinkAdmin, Notice, PageHeader, Pill } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { moveService } from "./actions";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesAdminPage({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  await requireUser("content.edit");
  const { deleted } = await searchParams;
  const rows = await db().service.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }], include: { image: true } });
  return (
    <>
      <PageHeader title="Services" description="The order here is the order on the website." actions={<ButtonLinkAdmin href="/admin/services/new">New service</ButtonLinkAdmin>} />
      {deleted && <Notice tone="success">Service deleted.</Notice>}
      <ol className="flex flex-col gap-2">
        {rows.map((s, i) => (
          <li key={s.id} className="flex items-center gap-4 rounded-card border border-line bg-white p-3">
            <span className="w-6 text-center font-mono text-xs text-ink-2">{String(i + 1).padStart(2, "0")}</span>
            <span className="relative block aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-card bg-background">
              {s.image && <Image src={s.image.url} alt="" fill sizes="80px" className="object-cover" />}
            </span>
            <Link href={`/admin/services/${s.id}`} className="min-w-0 flex-1">
              <span className="block font-medium text-ink hover:underline">{s.title}</span>
              <span className="block truncate text-xs text-ink-2">{s.short}</span>
            </Link>
            <Pill value={s.status} />
            <form action={moveService} className="flex gap-1">
              <input type="hidden" name="id" value={s.id} />
              <button name="dir" value="up" disabled={i === 0} aria-label={`Move ${s.title} up`} className="size-8 rounded-control border border-line disabled:opacity-30">
                ↑
              </button>
              <button name="dir" value="down" disabled={i === rows.length - 1} aria-label={`Move ${s.title} down`} className="size-8 rounded-control border border-line disabled:opacity-30">
                ↓
              </button>
            </form>
          </li>
        ))}
      </ol>
    </>
  );
}
