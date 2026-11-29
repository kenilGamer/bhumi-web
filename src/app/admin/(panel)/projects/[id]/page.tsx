import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Notice, PageHeader } from "@/components/admin/ui";
import { mediaOptions } from "@/lib/admin/content";
import { requireUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { ProjectForm, type ProjectValues } from "../ProjectForm";

export const metadata: Metadata = { title: "Edit project" };

export default async function ProjectEditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  await requireUser("content.edit");
  const { id } = await params;
  const { created } = await searchParams;
  const isNew = id === "new";
  const [project, categories, services, media] = await Promise.all([
    isNew ? null : db().project.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } } } }),
    db().projectCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    db().service.findMany({ orderBy: { sortOrder: "asc" }, select: { slug: true, title: true } }),
    mediaOptions(),
  ]);
  if (!isNew && !project) notFound();

  const values: ProjectValues = project
    ? {
        id: project.id,
        title: project.title,
        slug: project.slug,
        status: project.status,
        categoryId: project.categoryId,
        featured: project.featured,
        isSample: project.isSample,
        sortOrder: project.sortOrder,
        location: project.location,
        propertyType: project.propertyType,
        area: project.area,
        style: project.style,
        year: project.year,
        summary: project.summary,
        coverId: project.coverId,
        requirements: project.requirements.join("\n"),
        concept: project.concept,
        materials: ((project.materials as { name: string; use: string }[]) ?? []).map((m) => `${m.name} | ${m.use}`).join("\n"),
        execution: project.execution,
        result: project.result,
        services: project.services,
        gallery: project.images.map((i) => ({ mediaId: i.mediaId, space: i.space, caption: i.caption ?? "" })),
        seoTitle: project.seoTitle ?? "",
        seoDescription: project.seoDescription ?? "",
      }
    : {
        title: "",
        slug: "",
        status: "DRAFT",
        categoryId: categories[0]?.id ?? "",
        featured: false,
        isSample: false,
        sortOrder: 0,
        location: "",
        propertyType: "",
        area: "",
        style: "",
        year: "",
        summary: "",
        coverId: null,
        requirements: "",
        concept: "",
        materials: "",
        execution: "",
        result: "",
        services: [],
        gallery: [],
        seoTitle: "",
        seoDescription: "",
      };

  return (
    <>
      <PageHeader back={{ href: "/admin/projects", label: "Projects" }} title={isNew ? "New project" : project!.title} />
      {created && <Notice tone="success">Project created.</Notice>}
      <ProjectForm values={values} categories={categories.map((c) => ({ value: c.id, label: c.name }))} services={services} media={media} />
    </>
  );
}
