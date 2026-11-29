import { ProjectGrid } from "@/components/projects/ProjectGrid";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow, Heading, Section } from "@/components/ui/Section";
import { getProjectCategories, getProjects } from "@/lib/data/content";

/** 04 — Featured projects: large feature + asymmetric filtered grid. */
export async function FeaturedProjects() {
  const [projects, categories] = await Promise.all([getProjects(), getProjectCategories()]);
  const anySample = projects.some((p) => p.sample);
  return (
    <Section id="projects" label="Featured projects" tone="ivory">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <Eyebrow index="04">Selected Work</Eyebrow>
          <Heading
            value={{ before: "Rooms with a", italic: "point of view" }}
            className="mt-8 text-[clamp(2.5rem,1.4rem+4vw,6rem)] leading-[1] font-normal tracking-[-0.04em]"
          />
        </div>
        <div data-reveal className="lg:col-span-4">
          <p className="text-ink-2">
            Homes, workplaces and kitchens — each planned around the people who use it.
          </p>
          {anySample && (
            <p className="text-micro mt-4 text-ink-2 uppercase">
              Sample entries · project details and imagery to be confirmed by the studio
            </p>
          )}
        </div>
      </div>

      <div className="mt-14">
        <ProjectGrid projects={projects} categories={categories} limit={5} />
      </div>

      <div data-reveal className="mt-20 flex justify-center">
        <ButtonLink href="/projects" variant="outline" arrow className="rounded-card">
          View all projects
        </ButtonLink>
      </div>
    </Section>
  );
}
