import Link from "next/link";
import { MediaFrame } from "@/components/media/MediaFrame";
import { ArrowIcon } from "@/components/ui/Button";
import { Eyebrow, Heading, Section } from "@/components/ui/Section";
import { pavilionMaterials } from "@/content/hero";
import { studioIntro } from "@/content/studio";

/** 02 — Studio introduction: editorial heading, asymmetric image grid, pillars, material strip. */
export function StudioIntro() {
  return (
    <Section id="studio" label="Studio introduction" tone="light">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow index="02">The Studio</Eyebrow>
        </div>
        <Heading
          value={studioIntro.heading}
          className="text-[clamp(2.75rem,1.4rem+5vw,7.5rem)] leading-[0.98] font-normal tracking-[-0.04em] lg:col-span-8"
        />
      </div>

      <div className="mt-16 grid gap-6 lg:mt-24 lg:grid-cols-12 lg:gap-8">
        {/* tall image */}
        <div className="lg:col-span-5">
          <MediaFrame
            id="entrance-foyer-01"
            sizes="(min-width: 1024px) 40vw, 92vw"
            className="aspect-[4/5] rounded-card"
            caption="Foyer · carved ceiling panel"
          />
        </div>

        {/* offset middle column */}
        <div className="flex flex-col gap-6 lg:col-span-3 lg:pt-40">
          <MediaFrame id="bedroom-floating-bed-01" sizes="(min-width: 1024px) 24vw, 92vw" className="aspect-[3/4] rounded-card" />
          <div data-reveal className="rounded-card border border-line p-6">
            <p className="text-label mb-4 text-ink-2">Material library</p>
            <ul className="grid grid-cols-6 gap-1.5">
              {pavilionMaterials.map((m) => (
                <li key={m.id} title={m.name}>
                  <span className="block aspect-[1/2] rounded-[2px] border border-ink/10" style={{ backgroundColor: m.color }} />
                  <span className="sr-only">{m.name}</span>
                </li>
              ))}
            </ul>
            <p className="text-micro mt-3 text-ink-2">Oak · Plaster · Travertine · Bouclé · Wool · Brass</p>
          </div>
        </div>

        {/* text column */}
        <div className="flex flex-col lg:col-span-4 lg:pl-6">
          <p data-reveal className="text-[clamp(1.25rem,1.05rem+0.6vw,1.625rem)] leading-snug tracking-[-0.01em] text-ink">
            {studioIntro.lead}
          </p>
          <p data-reveal className="mt-6 text-ink-2">
            {studioIntro.body}
          </p>

          <ol className="mt-10 border-t border-line">
            {studioIntro.pillars.map((p) => (
              <li key={p.index} data-reveal className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-line py-5">
                <span className="font-mono text-xs text-ink-2">{p.index}</span>
                <div>
                  <p className="font-medium text-ink">{p.title}</p>
                  <p className="mt-1 text-sm text-ink-2">{p.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <Link
            data-reveal
            href="/about"
            className="group/btn mt-10 inline-flex items-center gap-3 self-start border-b border-ink pb-1 font-medium"
          >
            About the studio
            <ArrowIcon />
          </Link>
        </div>
      </div>
    </Section>
  );
}
