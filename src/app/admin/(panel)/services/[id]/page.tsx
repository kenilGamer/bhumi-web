import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Notice, PageHeader } from "@/components/admin/ui";
import { mediaOptions } from "@/lib/admin/content";
import { requireUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { ServiceForm, type ServiceValues } from "../ServiceForm";

export const metadata: Metadata = { title: "Edit service" };

export default async function ServiceEditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  await requireUser("content.edit");
  const { id } = await params;
  const { created } = await searchParams;
  const isNew = id === "new";
  const [service, categories, media] = await Promise.all([
    isNew ? null : db().service.findUnique({ where: { id }, include: { gallery: { orderBy: { sortOrder: "asc" } } } }),
    db().projectCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    mediaOptions(),
  ]);
  if (!isNew && !service) notFound();
  const values: ServiceValues = service
    ? {
        id: service.id,
        title: service.title,
        slug: service.slug,
        icon: service.icon,
        status: service.status,
        short: service.short,
        intro: service.intro,
        imageId: service.imageId,
        includes: ((service.includes as { title: string; text: string }[]) ?? []).map((x) => `${x.title} | ${x.text}`).join("\n"),
        idealFor: service.idealFor.join("\n"),
        deliverables: service.deliverables.join("\n"),
        relatedCategories: service.relatedCategories,
        gallery: service.gallery.map((g) => ({ mediaId: g.mediaId })),
        seoTitle: service.seoTitle ?? "",
        seoDescription: service.seoDescription ?? "",
      }
    : { title: "", slug: "", icon: "residential", status: "DRAFT", short: "", intro: "", imageId: null, includes: "", idealFor: "", deliverables: "", relatedCategories: [], gallery: [], seoTitle: "", seoDescription: "" };
  return (
    <>
      <PageHeader back={{ href: "/admin/services", label: "Services" }} title={isNew ? "New service" : service!.title} />
      {created && <Notice tone="success">Service created.</Notice>}
      <ServiceForm values={values} categories={categories.map((c) => c.name)} media={media} />
    </>
  );
}
