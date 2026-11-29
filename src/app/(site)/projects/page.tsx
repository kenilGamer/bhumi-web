import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { ProjectGrid } from "@/components/projects/ProjectGrid";
import { FinalCta } from "@/components/sections/FinalCta";
import { Section } from "@/components/ui/Section";
import { getProjectCategories, getProjects } from "@/lib/data/content";
import { RevealScope } from "@/components/motion/RevealScope";

export const metadata: Metadata = {
  title: "Interior Design Projects",
  description: "Residential, commercial and kitchen interiors by Bhumi Interior Design, Rajkot.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const [projects, categories] = await Promise.all([getProjects(), getProjectCategories()]);
  const anySample = projects.some((p) => p.sample);
  return (
    <>
      <PageHero
        index="02"
        eyebrow="Projects"
        title={{ before: "Selected", italic: "work" }}
        intro="Homes, workplaces and kitchens, each planned around the people who use them."
        crumbs={[{ label: "Projects", href: "/projects" }]}
        aside={
          anySample && (
          <p className="text-micro mt-6 border-t border-line pt-4 text-ink-2 uppercase">
            Sample entries — names, details and imagery are placeholders until confirmed by the studio.
          </p>
          )
        }
      />
      <Section tone="ivory" className="pt-0">
        <ProjectGrid projects={projects} categories={categories} headingAs="h2" priorityLead />
      </Section>
      <FinalCta />
      <RevealScope />
    </>
  );
}
