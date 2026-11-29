import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { FinalCta } from "@/components/sections/FinalCta";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { Eyebrow, Section } from "@/components/ui/Section";
import { RevealScope } from "@/components/motion/RevealScope";

export const metadata: Metadata = {
  title: "Our Design Process",
  description: "Discovery, concept, design development, execution and handover — how a Bhumi interior project runs.",
  alternates: { canonical: "/process" },
};

const faqs = [
  {
    q: "When should I contact an interior designer?",
    a: "As early as possible — ideally before civil changes, electrical points or plumbing are fixed. Early planning avoids rework later.",
  },
  {
    q: "Do you only design, or also execute?",
    a: "Both. You can engage us for design only, or for a turnkey project where we coordinate materials, vendors and site work through to handover.",
  },
  {
    q: "How is the budget handled?",
    a: "We discuss your budget in the first meeting and prepare an estimate alongside the design, so material and detailing decisions are made with cost in view.",
  },
  {
    q: "Will I see the design before work starts?",
    a: "Yes. Layouts, 3D visualisations and material selections are reviewed and approved before execution begins.",
  },
];

export default function ProcessPage() {
  return (
    <>
      <PageHero
        index="04"
        eyebrow="Process"
        title={{ before: "Five stages,", italic: "one clear path" }}
        intro="Each stage ends with something you can review and approve, so there are no surprises on site."
        crumbs={[{ label: "Process", href: "/process" }]}
      />
      <ProcessSection detailed />

      <Section tone="ivory">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Questions</Eyebrow>
            <h2 data-reveal className="mt-6 text-[clamp(2rem,1.5rem+1.8vw,3.25rem)] leading-[1.05] tracking-[-0.03em]">
              Common <em className="font-serif font-normal">questions</em>
            </h2>
          </div>
          <div className="border-t border-line lg:col-span-8">
            {faqs.map((f) => (
              <details data-reveal key={f.q} className="group border-b border-line">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg text-ink [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden="true" className="relative size-4 shrink-0">
                    <span className="absolute top-1/2 left-0 h-px w-4 bg-ink" />
                    <span className="absolute top-0 left-1/2 h-4 w-px bg-ink transition-transform duration-300 group-open:scale-y-0" />
                  </span>
                </summary>
                <p className="max-w-[62ch] pb-6 text-ink-2">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>
      <FinalCta />
      <RevealScope />
    </>
  );
}
