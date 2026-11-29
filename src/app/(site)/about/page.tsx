import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { MediaFrame } from "@/components/media/MediaFrame";
import { FinalCta } from "@/components/sections/FinalCta";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { Eyebrow, Section } from "@/components/ui/Section";
import { philosophy, studioIntro } from "@/content/studio";
import { getTeam } from "@/lib/data/content";
import { RevealScope } from "@/components/motion/RevealScope";

export const metadata: Metadata = {
  title: "About the Studio",
  description: "Bhumi Interior Design is an interior design studio in Rajkot, Gujarat — our philosophy, approach and expertise.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const team = await getTeam();
  return (
    <>
      <PageHero
        index="05"
        eyebrow="About Bhumi"
        title={{ before: "Interiors, planned", italic: "from the inside out" }}
        intro={studioIntro.lead}
        image="office-render-reception-01"
        crumbs={[{ label: "About", href: "/about" }]}
      />

      {/* Philosophy */}
      <Section tone="dark">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow tone="light">Philosophy</Eyebrow>
          </div>
          <div className="lg:col-span-8">
            <p data-reveal className="font-serif text-[clamp(2rem,1.4rem+2.6vw,4.25rem)] leading-[1.05] text-white italic">
              “{philosophy.heading}”
            </p>
            <div className="mt-10 grid gap-6 text-on-dark-2 md:grid-cols-2">
              {philosophy.paragraphs.map((p) => (
                <p data-reveal key={p}>
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* Approach */}
      <Section tone="ivory">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Our approach</Eyebrow>
            <p data-reveal className="mt-6 text-ink-2">
              {studioIntro.body}
            </p>
          </div>
          <ol className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:col-span-8">
            {philosophy.approach.map((a, i) => (
              <li data-reveal key={a.title} className="bg-ivory p-8">
                <span className="font-mono text-xs text-ink-2">{String(i + 1).padStart(2, "0")}</span>
                <h2 className="mt-6 text-[clamp(1.5rem,1.2rem+1vw,2.25rem)] tracking-[-0.02em]">{a.title}</h2>
                <p className="mt-2 text-ink-2">{a.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* Studio work imagery + expertise */}
      <Section tone="light">
        <div className="grid gap-6 lg:grid-cols-12">
          <MediaFrame id="bedroom-mustard-01" sizes="(min-width: 1024px) 40vw, 92vw" className="aspect-[3/4] rounded-card lg:col-span-5" />
          <div className="flex flex-col gap-6 lg:col-span-7">
            <MediaFrame id="office-render-cabin-04" sizes="(min-width: 1024px) 56vw, 92vw" className="aspect-[16/10] rounded-card" />
            <div className="grid gap-6 sm:grid-cols-2">
              <MediaFrame id="kitchen-yellow-01" sizes="(min-width: 1024px) 27vw, 92vw" className="aspect-square rounded-card" />
              <div data-reveal className="flex flex-col justify-between rounded-card border border-line p-6">
                <p className="text-label text-ink-2">Expertise</p>
                <ul className="mt-6 flex flex-col gap-2">
                  {philosophy.expertise.map((e) => (
                    <li key={e} className="flex items-center gap-3">
                      <span aria-hidden="true" className="size-1.5 bg-ink" />
                      {e}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Team — managed in Admin → Team; only published profiles appear */}
        <div className="mt-24 grid gap-10 border-t border-line pt-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Team</Eyebrow>
          </div>
          {team.length === 0 ? (
            <p data-reveal className="text-lead text-ink-2 lg:col-span-8">
              Profiles of the designers and site team will be added here once the studio shares them.
            </p>
          ) : (
            <ul className="grid gap-10 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
              {team.map((t) => (
                <li key={t.id}>
                  {t.photo ? (
                    <MediaFrame media={t.photo} sizes="(min-width: 1024px) 22vw, 45vw" className="aspect-[4/5] rounded-card" />
                  ) : (
                    <div aria-hidden="true" className="flex aspect-[4/5] items-end rounded-card border border-line p-5 font-serif text-5xl text-ink-2 italic">
                      {t.name.slice(0, 1)}
                    </div>
                  )}
                  <p data-reveal className="mt-4 text-lg text-ink">{t.name}</p>
                  <p data-reveal className="text-micro mt-1 text-ink-2 uppercase">{t.role}</p>
                  {t.bio && <p data-reveal className="mt-3 text-sm text-ink-2">{t.bio}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Section>

      <ProcessSection />
      <FinalCta />
      <RevealScope />
    </>
  );
}
