import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { MediaFrame } from "@/components/media/MediaFrame";
import { Section } from "@/components/ui/Section";
import { articles, formatDate } from "@/content/insights";
import { RevealScope } from "@/components/motion/RevealScope";

export const metadata: Metadata = {
  title: "Insights — Interior Design Journal",
  description: "Practical guidance on kitchens, lighting and materials from Bhumi Interior Design, Rajkot.",
  alternates: { canonical: "/insights" },
};

export default function InsightsPage() {
  const [lead, ...rest] = articles;
  return (
    <>
      <PageHero
        index="06"
        eyebrow="Insights"
        title={{ before: "Notes from", italic: "the studio" }}
        intro="Practical guidance on planning, materials and light — written for homeowners, not designers."
        crumbs={[{ label: "Insights", href: "/insights" }]}
      />
      <Section tone="ivory" className="pt-0">
        <Link href={`/insights/${lead.slug}`} className="group grid gap-8 border-t border-line pt-10 lg:grid-cols-12 lg:items-end">
          <MediaFrame id={lead.cover} hover sizes="(min-width: 1024px) 58vw, 92vw" className="aspect-[16/10] rounded-card lg:col-span-7" />
          <div className="lg:col-span-5 lg:pb-4">
            <p data-reveal className="text-micro text-ink-2 uppercase">
              {lead.category} · {formatDate(lead.date)} · {lead.readingMinutes} min read
            </p>
            <h2 data-reveal className="mt-4 text-[clamp(2rem,1.5rem+1.8vw,3.5rem)] leading-[1.05] tracking-[-0.03em] group-hover:underline group-hover:decoration-1 group-hover:underline-offset-8">
              {lead.title}
            </h2>
            <p data-reveal className="mt-5 text-ink-2">
              {lead.excerpt}
            </p>
          </div>
        </Link>

        <ul className="mt-20 grid gap-12 md:grid-cols-2">
          {rest.map((a) => (
            <li key={a.slug}>
              <Link href={`/insights/${a.slug}`} className="group block">
                <MediaFrame id={a.cover} hover sizes="(min-width: 768px) 45vw, 92vw" className="aspect-[4/3] rounded-card" />
                <p data-reveal className="text-micro mt-5 text-ink-2 uppercase">
                  {a.category} · {formatDate(a.date)} · {a.readingMinutes} min read
                </p>
                <h2 data-reveal className="mt-3 text-[clamp(1.5rem,1.25rem+0.8vw,2.125rem)] leading-tight tracking-[-0.02em] group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
                  {a.title}
                </h2>
                <p data-reveal className="mt-3 text-ink-2">
                  {a.excerpt}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <RevealScope />
    </>
  );
}
