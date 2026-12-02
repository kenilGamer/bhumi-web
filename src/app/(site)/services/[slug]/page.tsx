import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DetailFallback } from "@/components/layout/DetailFallback";
import { PageHero } from "@/components/layout/PageHero";
import { MediaFrame } from "@/components/media/MediaFrame";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { FinalCta } from "@/components/sections/FinalCta";
import { ArrowUpRightIcon } from "@/components/ui/Button";
import { Eyebrow, Section } from "@/components/ui/Section";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { getProjects, getService, getServices, getSettings } from "@/lib/data/content";
import { processSteps } from "@/content/studio";
import { RevealScope } from "@/components/motion/RevealScope";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const services = await getServices();
  // Cache Components requires at least one param. With an empty database
  // (fresh deploy, before seeding) build a placeholder that 404s; real
  // slugs added later render on demand (dynamicParams defaults to true).
  if (services.length === 0) return [{ slug: "__none" }];
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await getService((await params).slug);
  if (!s) return {};
  return {
    title: s.seoTitle ?? `${s.title} in Rajkot`,
    description: s.seoDescription ?? s.short,
    alternates: { canonical: `/services/${s.slug}` },
  };
}

async function ServiceDetail({ slug }: { slug: string }) {
  const [s, services, projects, site] = await Promise.all([getService(slug), getServices(), getProjects(), getSettings()]);
  if (!s) notFound();
  const related = projects.filter((p) => s.relatedCategories.includes(p.category)).slice(0, 2);
  const others = services.filter((o) => o.slug !== s.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.title,
    description: s.intro,
    provider: { "@type": "LocalBusiness", name: site.name, address: { "@type": "PostalAddress", addressLocality: site.location.city, addressRegion: site.location.region, addressCountry: site.location.countryCode } },
    areaServed: site.location.city,
  };

  return (
    <>
      <PageHero
        index={s.index}
        eyebrow="Service"
        title={s.title}
        intro={s.short}
        image={s.image}
        crumbs={[
          { label: "Services", href: "/services" },
          { label: s.title, href: `/services/${s.slug}` },
        ]}
        aside={<ServiceIcon kind={s.icon} className="mt-6 size-12 text-ink" />}
      />

      {/* overview + includes */}
      <Section tone="dark">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow as="h2" tone="light">Overview</Eyebrow>
            <p data-reveal className="mt-8 text-[clamp(1.375rem,1.1rem+0.9vw,2rem)] leading-snug tracking-[-0.01em] text-white">
              {s.intro}
            </p>
          </div>
          <div className="grid gap-px overflow-hidden rounded-card border border-line-dark bg-line-dark sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
            {s.includes.map((x, i) => (
              <div data-reveal key={x.title} className="bg-deep p-7">
                <p className="font-mono text-xs text-on-dark-2">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-4 text-xl text-white">{x.title}</h3>
                <p className="mt-2 text-sm text-on-dark-2">{x.text}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* gallery + deliverables */}
      <Section tone="ivory">
        <div className="grid gap-6 lg:grid-cols-12">
          {s.gallery.map((m, i) => (
            <MediaFrame
              key={m.id}
              media={m}
              sizes="(min-width: 1024px) 33vw, 92vw"
              className={i === 0 ? "aspect-[4/5] rounded-card lg:col-span-5" : i === 1 ? "aspect-[4/5] rounded-card lg:col-span-4 lg:mt-24" : "aspect-[3/4] rounded-card lg:col-span-3"}
            />
          ))}
        </div>
        <div className="mt-20 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow as="h2">Ideal for</Eyebrow>
            <ul className="mt-6 flex flex-col border-t border-line">
              {s.idealFor.map((x) => (
                <li data-reveal key={x} className="border-b border-line py-4 text-lg">
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-4 lg:col-start-6">
            <Eyebrow as="h2">You receive</Eyebrow>
            <ul className="mt-6 flex flex-col border-t border-line">
              {s.deliverables.map((x, i) => (
                <li data-reveal key={x} className="flex gap-4 border-b border-line py-4">
                  <span className="font-mono text-xs text-ink-2">{String(i + 1).padStart(2, "0")}</span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-3 lg:col-start-10">
            <Eyebrow as="h2">How it runs</Eyebrow>
            <ol className="mt-6 flex flex-col gap-3 text-sm text-ink-2">
              {processSteps.map((p) => (
                <li data-reveal key={p.index}>
                  <span className="font-mono text-ink">{p.index}</span> {p.title}
                </li>
              ))}
            </ol>
            <Link href="/process" className="mt-6 inline-block border-b border-ink pb-1 text-sm font-medium">
              Full process
            </Link>
          </div>
        </div>
      </Section>

      {related.length > 0 && (
        <Section tone="light">
          <Eyebrow as="h2">Related work</Eyebrow>
          <div className="mt-12 grid gap-12 lg:grid-cols-2">
            {related.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </Section>
      )}

      <Section tone="light" className="pt-0">
        <Eyebrow as="h2">Other services</Eyebrow>
        <ul className="mt-8 grid border-t border-line sm:grid-cols-2 lg:grid-cols-5">
          {others.map((o) => (
            <li key={o.slug} data-reveal className="border-b border-line sm:odd:border-r lg:border-r lg:last:border-r-0">
              <Link href={`/services/${o.slug}`} className="group flex h-full flex-col gap-6 p-6 transition-colors hover:bg-ivory">
                <ServiceIcon kind={o.icon} className="size-9" />
                <span className="text-lg leading-tight">{o.title}</span>
                <span className="mt-auto flex size-10 items-center justify-center rounded-full border border-line transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-ivory">
                  <ArrowUpRightIcon />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <FinalCta />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <RevealScope />
    </>
  );
}

/**
 * The params read lives inside Suspense so the route's shared App Shell stays
 * URL-independent (Partial Prefetching → instant navigation). Known slugs are
 * still fully prerendered at build time via generateStaticParams.
 */
export default function ServicePage({ params }: Props) {
  return (
    <Suspense fallback={<DetailFallback />}>
      {params.then(({ slug }) => (
        <ServiceDetail slug={slug} />
      ))}
    </Suspense>
  );
}
