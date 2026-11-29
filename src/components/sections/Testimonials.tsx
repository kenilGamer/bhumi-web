import { Eyebrow, Section } from "@/components/ui/Section";
import { getTestimonials } from "@/lib/data/content";
import { TestimonialCarousel } from "./TestimonialCarousel";

/**
 * 07 — Testimonials. Only testimonials marked verified AND published in the
 * admin are shown; with none on file the section is omitted entirely rather
 * than showing placeholder praise.
 */
export async function Testimonials() {
  const items = await getTestimonials();
  if (items.length === 0) return null;
  return (
    <Section id="testimonials" label="Client testimonials" tone="ivory">
      <Eyebrow index="07">Client Words</Eyebrow>
      <TestimonialCarousel items={items} />
    </Section>
  );
}
