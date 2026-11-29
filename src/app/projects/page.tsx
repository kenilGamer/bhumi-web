import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { ProjectGrid } from "@/components/projects/ProjectGrid";
import { FinalCta } from "@/components/sections/FinalCta";
import { Section } from "@/components/ui/Section";
import { projects } from "@/content/projects";
import { RevealScope } from "@/components/motion/RevealScope";

export const metadata: Metadata = {
  title: "Interior Design Projects",
  description: "Residential, commercial and kitchen interiors by Bhumi Interior Design, Rajkot.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  const ordered = [...projects].sort((a, b) => Number(b.featured) - Number(a.featured));
  return (
    <>
      <PageHero
        index="02"
        eyebrow="Projects"
        title={{ before: "Selected", italic: "work" }}
        intro="Homes, workplaces and kitchens, each planned around the people who use them."
        crumbs={[{ label: "Projects", href: "/projects" }]}
        aside={
          <p className="text-micro mt-6 border-t border-line pt-4 text-ink-2 uppercase">
            Sample entries — names, details and imagery are placeholders until confirmed by the studio.
          </p>
        }
      />
      <Section tone="ivory" className="pt-0">
        <ProjectGrid projects={ordered} />
      </Section>
      <FinalCta />
      <RevealScope />
    </>
  );
}
