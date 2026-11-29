import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow, Heading, Section } from "@/components/ui/Section";
import { processSteps } from "@/content/studio";
import { ProcessTimeline } from "./ProcessTimeline";

/** 06 — Design process: five stages on an architectural timeline. */
export function ProcessSection({ detailed = false }: { detailed?: boolean }) {
  return (
    <Section id="process" label="Design process" tone="dark" className="overflow-hidden">
      {/* drafting grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.05] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:96px_96px]"
      />
      <div className="relative grid gap-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <Eyebrow index="06" tone="light">
            Process
          </Eyebrow>
          <Heading
            value={{ before: "From first visit to", italic: "handover" }}
            className="mt-8 text-[clamp(2.5rem,1.4rem+4vw,6rem)] leading-[1] font-normal tracking-[-0.04em] text-white"
          />
        </div>
        <div data-reveal className="lg:col-span-4 lg:col-start-9">
          <p className="text-on-dark-2">
            Five clear stages, each ending in something you can review and approve before we move on.
          </p>
          {!detailed && (
            <ButtonLink href="/process" variant="inverse" arrow className="mt-6 rounded-card">
              How we work
            </ButtonLink>
          )}
        </div>
      </div>
      <ProcessTimeline steps={processSteps} detailed={detailed} />
    </Section>
  );
}
