import type { MetadataRoute } from "next";
import { articles } from "@/content/insights";
import { site } from "@/content/site";
import { getProjects, getServices } from "@/lib/data/content";

/**
 * sitemap.xml — public pages plus every published service, published real
 * project (sample placeholders are noindex and excluded) and article.
 * Content comes from the cached queries, so the sitemap updates whenever the
 * admin publishes something.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, projects] = await Promise.all([getServices(), getProjects()]);
  const url = (path: string) => new URL(path, site.url).toString();
  const pages: MetadataRoute.Sitemap = [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/projects"), changeFrequency: "weekly", priority: 0.9 },
    { url: url("/services"), changeFrequency: "monthly", priority: 0.9 },
    { url: url("/contact"), changeFrequency: "yearly", priority: 0.8 },
    { url: url("/about"), changeFrequency: "monthly", priority: 0.6 },
    { url: url("/process"), changeFrequency: "yearly", priority: 0.6 },
    { url: url("/insights"), changeFrequency: "monthly", priority: 0.5 },
    { url: url("/privacy-policy"), changeFrequency: "yearly", priority: 0.2 },
  ];
  return [
    ...pages,
    ...services.map((s) => ({ url: url(`/services/${s.slug}`), changeFrequency: "monthly" as const, priority: 0.8 })),
    ...projects.filter((p) => !p.sample).map((p) => ({ url: url(`/projects/${p.slug}`), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...articles.map((a) => ({ url: url(`/insights/${a.slug}`), lastModified: a.date, changeFrequency: "yearly" as const, priority: 0.5 })),
  ];
}
