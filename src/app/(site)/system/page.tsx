import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Monogram, Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { MetaItem, TechLabel } from "@/components/ui/Label";
import { listMediaAssets } from "@/lib/data/content";
import { RevealScope } from "@/components/motion/RevealScope";

export const metadata: Metadata = {
  title: "Design System",
  robots: { index: false, follow: false },
};

const colors = [
  ["primary / surface", "#2C2E33", "AURA charcoal — UI chrome, sidebar, primary buttons"],
  ["deep", "#17191D", "Hero stage, overlays, dark sections"],
  ["background / secondary", "#E2E4E6", "AURA architectural grey — page ground"],
  ["ivory", "#F5F3EF", "Warm editorial panels"],
  ["white", "#FFFFFF", "Highlights on charcoal"],
  ["ink", "#111827", "Primary text"],
  ["ink-2", "#4B5563", "Secondary text"],
  ["line", "#C9C9C5", "Hairline borders on light"],
] as const;

function Section({ index, title, children }: { index: string; title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-8 border-t border-line py-section lg:grid-cols-12">
      <TechLabel index={index} as="h2" className="text-ink-2 lg:col-span-3">
        {title}
      </TechLabel>
      <div className="lg:col-span-9">{children}</div>
    </section>
  );
}

export default async function SystemPage() {
  // Internal design reference — not part of the production site.
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_SYSTEM_PAGE !== "1") notFound();
  const media = await listMediaAssets();
  return (
    <div className="px-gutter pt-[var(--header-h)] 2xl:px-16">
      <header className="py-section">
        <TechLabel index="00" className="text-ink-2">
          Internal reference · not indexed
        </TechLabel>
        <h1 className="text-hero mt-8">
          Design <em className="font-serif font-normal">System</em>
        </h1>
        <p className="text-lead mt-6 max-w-[56ch] text-ink-2">
          Tokens from DESIGN.md (AURA Architecture | Vision 01) extended with Bhumi&apos;s warm ivory, deep
          charcoal and an editorial serif. Everything below is live code, not a mockup.
        </p>
      </header>

      <Section index="01" title="Identity">
        <div className="flex flex-wrap items-center gap-10">
          <Logo className="text-ink" />
          <span className="rounded-card bg-surface p-5 text-on-dark">
            <Logo />
          </span>
          <Monogram className="size-16 text-ink" />
        </div>
      </Section>

      <Section index="02" title="Colour">
        <ul className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 xl:grid-cols-4">
          {colors.map(([name, hex, use]) => (
            <li key={name} className="bg-ivory">
              <span className="block h-24 border-b border-line" style={{ backgroundColor: hex }} />
              <span className="block p-4">
                <span className="text-label block">{name}</span>
                <span className="mt-1 block font-mono text-sm">{hex}</span>
                <span className="mt-2 block text-sm text-ink-2">{use}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section index="03" title="Typography">
        <div className="flex flex-col gap-10">
          <div>
            <p className="text-micro mb-3 text-ink-2">HERO · INTER 500 · CLAMP 52–148PX / 0.94</p>
            <p className="text-hero">
              Spaces That <em className="font-serif font-normal">Feel</em>
            </p>
          </div>
          <div>
            <p className="text-micro mb-3 text-ink-2">DISPLAY-LG · INTER 500 · 64PX / 1.04</p>
            <p className="text-display">
              Designing Spaces <em className="font-serif font-normal">Beyond</em> Interiors
            </p>
          </div>
          <div>
            <p className="text-micro mb-3 text-ink-2">TITLE · INTER 500</p>
            <p className="text-title">Residential Interiors</p>
          </div>
          <div>
            <p className="text-micro mb-3 text-ink-2">BODY-MD · INTER 400 · 16PX / 1.6</p>
            <p className="max-w-[60ch]">
              Bespoke interior design for homes, offices, and commercial spaces that blend aesthetics,
              function and long-term value.
            </p>
          </div>
          <div>
            <p className="text-micro mb-3 text-ink-2">LABEL-MD · JETBRAINS MONO 600 · 12PX</p>
            <TechLabel index="04">Featured Projects</TechLabel>
          </div>
          <dl className="grid max-w-xl grid-cols-3 gap-6 border-t border-line pt-6">
            <MetaItem label="Area" value="2,400 sq ft" />
            <MetaItem label="Style" value="Warm Minimal" />
            <MetaItem label="Year" value="Sample" />
          </dl>
        </div>
      </Section>

      <Section index="04" title="Controls">
        <div className="flex flex-wrap items-center gap-4">
          <Button arrow>Start Your Project</Button>
          <Button variant="outline">Contact Studio</Button>
          <span className="rounded-card bg-deep p-4">
            <Button variant="inverse" arrow>
              Get a Quote
            </Button>
          </span>
        </div>
        <p className="text-micro mt-6 text-ink-2">
          RADIUS · CONTROL 8PX · CARD 3PX — SPACING BASE 8PX · GAP 16PX · CARD PADDING 24PX · SECTION 80PX
        </p>
      </Section>

      <Section index="05" title={`Media library · ${media.length} imported`}>
        <p className="mb-6 max-w-[62ch] text-ink-2">
          Curated from the previous website&apos;s 134 photographs. Provenance is unverified until the
          studio confirms each image is their own work. Camera stamps are kept as captured. See
          docs/asset-inventory.md.
        </p>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
          {media.map((m) => (
            <li key={m.id}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-secondary">
                <Image
                  src={m.src}
                  alt={m.alt}
                  fill
                  sizes="(min-width: 1280px) 16vw, (min-width: 640px) 30vw, 45vw"
                  className="object-cover"
                  style={{ objectPosition: m.focus }}
                />
              </div>
              <p className="text-micro mt-2 break-all text-ink">{m.key}</p>
              <p className="text-micro mt-1 text-ink-2 uppercase">
                {m.kind} · {m.category} · {m.width}×{m.height}
                {m.watermark && " · stamp"}
              </p>
            </li>
          ))}
        </ul>
      </Section>
      <RevealScope />
    </div>
  );
}
