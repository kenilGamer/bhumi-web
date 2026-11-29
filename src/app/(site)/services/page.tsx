import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { MediaFrame } from "@/components/media/MediaFrame";
import { FinalCta } from "@/components/sections/FinalCta";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { ArrowIcon } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { getServiceDetails } from "@/lib/data/content";
import { cn } from "@/lib/cn";
import { RevealScope } from "@/components/motion/RevealScope";

export const metadata: Metadata = {
  title: "Interior Design Services in Rajkot",
  description:
    "Residential and commercial interiors, modular kitchens, space planning, turnkey execution and renovation from Bhumi Interior Design, Rajkot.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const services = await getServiceDetails();
  return (
    <>
      <PageHero
        index="03"
        eyebrow="Services"
        title={{ before: "What we", italic: "design" }}
        intro="Services that can stand alone or combine into a single project — from one kitchen to a complete turnkey home or office."
        crumbs={[{ label: "Services", href: "/services" }]}
      />

      <Section tone="ivory" className="pt-0">
        <ol className="flex flex-col gap-24 lg:gap-36">
          {services.map((s, i) => {
            const flip = i % 2 === 1;
            return (
              <li key={s.slug} id={s.slug} className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-8">
                <Link
                  href={`/services/${s.slug}`}
                  className={cn("group block lg:col-span-7", flip && "lg:order-2 lg:col-start-6")}
                  tabIndex={-1}
                  aria-hidden
                >
                  <MediaFrame media={s.image} hover sizes="(min-width: 1024px) 56vw, 92vw" className="aspect-[4/3] rounded-card" />
                </Link>
                <div className={cn("lg:col-span-4", flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-9")}>
                  <div data-reveal className="flex items-center gap-4 text-ink-2">
                    <span className="font-mono text-xs">{s.index}</span>
                    <ServiceIcon kind={s.icon} className="size-9 text-ink" />
                  </div>
                  <h2 data-reveal className="mt-6 text-[clamp(2rem,1.5rem+1.8vw,3.25rem)] leading-[1.05] tracking-[-0.03em] text-ink">
                    {s.title}
                  </h2>
                  <p data-reveal className="mt-5 text-ink-2">
                    {s.intro}
                  </p>
                  <ul data-reveal className="mt-6 flex flex-wrap gap-2">
                    {s.idealFor.map((x) => (
                      <li key={x} className="rounded-full border border-line px-3 py-1 text-sm">
                        {x}
                      </li>
                    ))}
                  </ul>
                  <Link
                    data-reveal
                    href={`/services/${s.slug}`}
                    className="group/btn mt-8 inline-flex items-center gap-3 border-b border-ink pb-1 font-medium"
                  >
                    Explore {s.title}
                    <ArrowIcon />
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      </Section>

      <ProcessSection />
      <FinalCta />
      <RevealScope />
    </>
  );
}
