import type { Metadata } from "next";
import { Card, EmptyState, PageHeader, Pill } from "@/components/admin/ui";
import { mediaOptions } from "@/lib/admin/content";
import { requireUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { TestimonialForm } from "./PeopleForms";

export const metadata: Metadata = { title: "Testimonials" };

export default async function TestimonialsPage() {
  await requireUser("content.edit");
  const [rows, media] = await Promise.all([db().testimonial.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }), mediaOptions()]);
  return (
    <>
      <PageHeader
        title="Testimonials"
        description="Client words for the homepage. Only testimonials that are both published and verified with the client are shown; the section stays hidden until at least one is."
      />
      <Card title="Add a testimonial" className="mb-6">
        <TestimonialForm values={{ quote: "", name: "", project: "", photoId: null, verified: false, status: "DRAFT", sortOrder: 0 }} media={media} />
      </Card>
      {rows.length === 0 ? (
        <EmptyState title="No testimonials yet">Add real client feedback above — never placeholder quotes.</EmptyState>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((t) => (
            <details key={t.id} className="rounded-card border border-line bg-white">
              <summary className="flex cursor-pointer flex-wrap items-center gap-3 p-4">
                <span className="font-medium">{t.name}</span>
                <Pill value={t.status} />
                {t.status === "PUBLISHED" && !t.verified && <Pill value="DRAFT" label="Not verified — hidden" />}
                <span className="w-full truncate text-sm text-ink-2 sm:w-auto sm:flex-1">“{t.quote}”</span>
              </summary>
              <div className="border-t border-line p-4">
                <TestimonialForm
                  values={{ id: t.id, quote: t.quote, name: t.name, project: t.project ?? "", photoId: t.photoId, verified: t.verified, status: t.status, sortOrder: t.sortOrder }}
                  media={media}
                />
              </div>
            </details>
          ))}
        </div>
      )}
    </>
  );
}
