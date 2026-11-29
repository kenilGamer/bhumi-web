import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow, Heading, Section } from "@/components/ui/Section";
import { getServices } from "@/lib/data/content";
import { ServicesList } from "./ServicesList";

/** 03 — Services: indexed editorial list with a hover-driven image panel. */
export async function ServicesSection() {
  const services = await getServices();
  return (
    <Section id="services" label="Services" tone="dark">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <Eyebrow index="03" tone="light">
            Services
          </Eyebrow>
          <Heading
            value={{ before: "How we", italic: "shape", after: "a space" }}
            className="mt-8 text-[clamp(2.5rem,1.4rem+4vw,6rem)] leading-[1] font-normal tracking-[-0.04em] text-white"
          />
        </div>
        <div data-reveal className="lg:col-span-4 lg:col-start-9">
          <p className="text-on-dark-2">
            From a single modular kitchen to a complete turnkey home or office — each service can stand alone or
            combine into one project.
          </p>
          <ButtonLink href="/services" variant="inverse" arrow className="mt-6 rounded-card">
            All services
          </ButtonLink>
        </div>
      </div>
      <ServicesList services={services} />
    </Section>
  );
}
