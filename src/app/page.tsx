import { Hero } from "@/components/hero/Hero";
import { TechLabel } from "@/components/ui/Label";
import { ButtonLink } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* Build boundary — the remaining homepage sections land in Phase 3. */}
      <section aria-label="Build status" className="border-t border-line px-gutter py-section 2xl:px-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <TechLabel index="02" className="text-ink-2 lg:col-span-4">
            Studio Introduction — next
          </TechLabel>
          <div className="lg:col-span-8">
            <h2 className="text-display text-ink">
              Designing Spaces <em className="font-serif font-normal">Beyond</em> Interiors
            </h2>
            <p className="text-lead mt-6 max-w-[52ch] text-ink-2">
              Phase 1 preview: design system, navigation and the signature hero. Studio introduction,
              services, featured projects, process, testimonials and the footer follow in Phase 3.
            </p>
            <ButtonLink href="/system" variant="outline" arrow className="mt-8">
              View the design system
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
