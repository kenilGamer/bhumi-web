import { ButtonLink } from "@/components/ui/Button";
import { TechLabel } from "@/components/ui/Label";

/** Interim route shell so navigation never dead-ends while later phases are built. */
export function PageStub({
  index,
  eyebrow,
  title,
  phase,
  description,
}: {
  index: string;
  eyebrow: string;
  title: string;
  phase: string;
  description: string;
}) {
  return (
    <section className="grid min-h-svh content-between gap-16 px-gutter pt-[calc(var(--header-h)+var(--spacing-section))] pb-section 2xl:px-16">
      <TechLabel index={index} className="text-ink-2">
        {eyebrow}
      </TechLabel>
      <div className="max-w-5xl">
        <h1 className="text-display text-ink">{title}</h1>
        <p className="text-lead mt-6 max-w-[48ch] text-ink-2">{description}</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-6 border-t border-line pt-6">
        <p className="text-micro uppercase text-ink-2">In development · {phase}</p>
        <ButtonLink href="/" variant="outline" arrow>
          Back to studio index
        </ButtonLink>
      </div>
    </section>
  );
}
