import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { DetailFallback } from "@/components/layout/DetailFallback";
import { MediaFrame } from "@/components/media/MediaFrame";
import { ProjectCard, SampleBadge } from "@/components/projects/ProjectCard";
import { FinalCta } from "@/components/sections/FinalCta";
import { ArrowIcon } from "@/components/ui/Button";
import { Eyebrow, Section } from "@/components/ui/Section";
import { getProject, getProjects, getServices } from "@/lib/data/content";
import { RevealScope } from "@/components/motion/RevealScope";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const projects = await getProjects();
  // Cache Components requires at least one param. With an empty database
  // (fresh deploy, before seeding) build a placeholder that 404s; real
  // slugs added later render on demand (dynamicParams defaults to true).
  if (projects.length === 0) return [{ slug: "__none" }];
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProject((await params).slug);
  if (!p) return {};
  return {
    title: p.seoTitle ?? `${p.title} — ${p.propertyType}`,
    description: p.seoDescription ?? p.summary,
    alternates: { canonical: `/projects/${p.slug}` },
    // Sample entries stay out of search results until real data replaces them.
    robots: p.sample ? { index: false, follow: true } : undefined,
  };
}

async function ProjectDetail({ slug }: { slug: string }) {
  const [p, projects, services] = await Promise.all([getProject(slug), getProjects(), getServices()]);
  if (!p) notFound();
  const related = [
    ...projects.filter((x) => x.slug !== p.slug && x.category === p.category),
    ...projects.filter((x) => x.slug !== p.slug && x.category !== p.category),
  ].slice(0, 2);
  const idx = projects.findIndex((x) => x.slug === p.slug);
  const next = projects[(idx + 1) % projects.length];
  const meta = [
    { label: "Location", value: p.location },
    { label: "Property", value: p.propertyType },
    { label: "Area", value: p.area },
    { label: "Style", value: p.style },
    { label: "Year", value: p.year },
    { label: "Category", value: p.category },
  ];

  return (
    <>
      {/* 1. Project hero */}
      <header className="relative bg-ivory">
        <div className="px-gutter pt-[calc(var(--header-h)+clamp(2rem,1rem+3vw,4rem))] pb-12 2xl:px-16">
          <Breadcrumbs
            items={[
              { label: "Projects", href: "/projects" },
              { label: p.title, href: `/projects/${p.slug}` },
            ]}
          />
          <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div data-reveal className="flex items-center gap-3">
                <span className="text-[0.75rem] font-medium tracking-[0.3em] text-ink uppercase">{p.category}</span>
                {p.sample && <SampleBadge className="text-ink-2" />}
              </div>
              <h1 className="mt-6 text-[clamp(3rem,1.6rem+5.4vw,8rem)] leading-[0.95] font-normal tracking-[-0.045em] text-ink">
                {p.title}
              </h1>
            </div>
            <p data-reveal className="text-lead text-ink-2 lg:col-span-4">
              {p.summary}
            </p>
          </div>
        </div>
        <div className="relative px-gutter 2xl:px-16">
          <div aria-hidden="true" className="absolute inset-x-0 top-1/2 bottom-0 bg-deep" />
          <MediaFrame media={p.cover} preload sizes="96vw" className="relative aspect-[16/10] rounded-card lg:aspect-[21/9]" />
        </div>
      </header>

      {p.sample && (
        <div className="bg-deep px-gutter pt-6 2xl:px-16">
          <p className="text-micro text-on-dark-2 uppercase">
            Sample project — names, metadata and narrative are placeholders. Images are from the studio library and may
            come from different sites.
          </p>
        </div>
      )}

      {/* 2–6. Overview + metadata */}
      <Section tone="dark">
        <div className="grid gap-12 lg:grid-cols-12">
          <dl className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-card border border-line-dark bg-line-dark lg:col-span-5">
            {meta.map((m) => (
              <div data-reveal key={m.label} className="bg-deep p-5">
                <dt className="text-micro text-on-dark-2 uppercase">{m.label}</dt>
                <dd className="mt-2 font-mono text-sm text-white">{m.value}</dd>
              </div>
            ))}
          </dl>
          <div className="lg:col-span-6 lg:col-start-7">
            {/* 7. Client requirements */}
            <Eyebrow as="h2" tone="light">The brief</Eyebrow>
            <ul className="mt-6 flex flex-col border-t border-line-dark">
              {p.requirements.map((r, i) => (
                <li data-reveal key={r} className="flex gap-5 border-b border-line-dark py-4 text-on-dark">
                  <span className="font-mono text-xs text-on-dark-2">{String(i + 1).padStart(2, "0")}</span>
                  {r}
                </li>
              ))}
            </ul>
            {/* 8. Design concept */}
            <Eyebrow as="h2" tone="light" className="mt-14">
              Design concept
            </Eyebrow>
            <p data-reveal className="mt-6 text-[clamp(1.25rem,1.05rem+0.7vw,1.75rem)] leading-snug text-white">
              {p.concept}
            </p>
          </div>
        </div>
      </Section>

      {/* 9. Material selection */}
      <Section tone="ivory">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow as="h2">Material selection</Eyebrow>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:col-span-8">
            {p.materials.map((m) => (
              <li data-reveal key={m.name} className="bg-ivory p-6">
                <p className="text-lg text-ink">{m.name}</p>
                <p className="text-micro mt-1 text-ink-2 uppercase">{m.use}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* 10. Space-by-space gallery */}
        <div className="mt-24">
          <Eyebrow as="h2">Space by space</Eyebrow>
          <div className="mt-10 grid gap-x-6 gap-y-14 lg:grid-cols-12">
            {p.gallery.map((g, i) => {
              const layout = [
                "lg:col-span-8",
                "lg:col-span-4 lg:mt-40",
                "lg:col-span-5",
                "lg:col-span-7 lg:mt-24",
                "lg:col-span-6 lg:col-start-4",
                "lg:col-span-6",
              ][i % 6];
              const aspect = i % 3 === 1 ? "aspect-[3/4]" : "aspect-[4/3]";
              return (
                <figure key={g.media.id + i} className={layout}>
                  <MediaFrame media={g.media} sizes="(min-width: 1024px) 60vw, 92vw" className={`${aspect} rounded-card`} />
                  <figcaption data-reveal className="mt-4 flex items-baseline justify-between gap-4 border-t border-line pt-3">
                    <span className="font-serif text-lg text-ink italic">{g.space}</span>
                    {g.caption && <span className="text-micro text-right text-ink-2 uppercase">{g.caption}</span>}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      </Section>

      {/* 11–12. Execution + result */}
      <Section tone="light">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow as="h2">Execution</Eyebrow>
            <p data-reveal className="mt-6 text-ink-2">
              {p.execution}
            </p>
            <Eyebrow as="h2" className="mt-12">Services</Eyebrow>
            <ul className="mt-5 flex flex-wrap gap-2">
              {p.services.map((slug) => {
                const s = services.find((x) => x.slug === slug);
                return s ? (
                  <li key={slug}>
                    <Link href={`/services/${slug}`} className="inline-block rounded-full border border-line px-3.5 py-1.5 text-sm hover:border-ink">
                      {s.title}
                    </Link>
                  </li>
                ) : null;
              })}
            </ul>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Eyebrow as="h2">The result</Eyebrow>
            <p data-reveal className="mt-6 font-serif text-[clamp(1.75rem,1.3rem+1.6vw,3rem)] leading-[1.1] text-ink italic">
              {p.result}
            </p>
          </div>
        </div>
      </Section>

      {/* 13. Related + next */}
      <Section tone="ivory">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Eyebrow as="h2">Related projects</Eyebrow>
          <Link href={`/projects/${next.slug}`} className="group/btn inline-flex items-center gap-3 border-b border-ink pb-1 font-medium">
            Next: {next.title}
            <ArrowIcon />
          </Link>
        </div>
        <div className="mt-12 grid gap-12 lg:grid-cols-2">
          {related.map((r) => (
            <ProjectCard key={r.slug} project={r} />
          ))}
        </div>
      </Section>

      {/* 14. Consultation CTA */}
      <FinalCta />
      <RevealScope />
    </>
  );
}

/**
 * The params read lives inside Suspense so the route's shared App Shell stays
 * URL-independent (Partial Prefetching → instant navigation). Known slugs are
 * still fully prerendered at build time via generateStaticParams.
 */
export default function ProjectPage({ params }: Props) {
  return (
    <Suspense fallback={<DetailFallback />}>
      {params.then(({ slug }) => (
        <ProjectDetail slug={slug} />
      ))}
    </Suspense>
  );
}
