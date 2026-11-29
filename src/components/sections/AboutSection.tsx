import { MediaFrame } from "@/components/media/MediaFrame";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow, Section } from "@/components/ui/Section";
import { philosophy } from "@/content/studio";

/** 05 — About Bhumi: philosophy, approach, expertise, studio imagery. */
export function AboutSection() {
  return (
    <Section id="about" label="About Bhumi" tone="light">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <Eyebrow index="05">About Bhumi</Eyebrow>
          <blockquote
            data-reveal
            className="mt-8 font-serif text-[clamp(2rem,1.4rem+2.4vw,4rem)] leading-[1.05] tracking-[-0.01em] text-ink italic"
          >
            “{philosophy.heading}”
          </blockquote>
          <div className="mt-10 flex flex-col gap-5 text-ink-2">
            {philosophy.paragraphs.map((p) => (
              <p data-reveal key={p}>
                {p}
              </p>
            ))}
          </div>
          <ButtonLink data-reveal href="/about" variant="outline" arrow className="mt-10 rounded-card">
            Our approach
          </ButtonLink>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:col-span-6 lg:col-start-7">
          <MediaFrame id="wardrobe-arched-01" sizes="(min-width: 1024px) 24vw, 45vw" className="aspect-[3/4] rounded-card" />
          <MediaFrame id="mandir-01" sizes="(min-width: 1024px) 24vw, 45vw" className="mt-16 aspect-[3/4] rounded-card" />

          <div className="col-span-2 mt-6 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2">
            {philosophy.approach.map((a, i) => (
              <div data-reveal key={a.title} className="bg-background p-6">
                <p className="font-mono text-xs text-ink-2">{String(i + 1).padStart(2, "0")}</p>
                <p className="mt-3 text-lg font-medium text-ink">{a.title}</p>
                <p className="mt-1 text-sm text-ink-2">{a.text}</p>
              </div>
            ))}
          </div>

          <ul data-reveal className="col-span-2 mt-4 flex flex-wrap gap-2">
            {philosophy.expertise.map((e) => (
              <li key={e} className="rounded-full border border-line px-3.5 py-1.5 text-sm text-ink">
                {e}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
