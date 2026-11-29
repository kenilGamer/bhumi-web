import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { ArrowUpRightIcon } from "@/components/ui/Button";
import { Eyebrow, Section } from "@/components/ui/Section";
import { site } from "@/content/site";
import { RevealScope } from "@/components/motion/RevealScope";

export const metadata: Metadata = {
  title: "Contact — Start Your Project",
  description: "Talk to Bhumi Interior Design in Rajkot about your home, office or commercial interior.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const { contact, location } = site;
  const channels = [
    { label: "Call", value: contact.phonePrimary.display, href: contact.phonePrimary.href, note: contact.phoneSecondary.display },
    { label: "WhatsApp", value: "Message the studio", href: contact.whatsapp.href, note: contact.phonePrimary.display, external: true },
    { label: "Email", value: contact.email, href: `mailto:${contact.email}`, note: "We reply within working hours" },
  ];

  return (
    <>
      <PageHero
        index="07"
        eyebrow="Contact"
        title={{ before: "Let's design", italic: "your space" }}
        intro="Tell us about your property, timeline and budget. We'll get back to you to arrange a first conversation."
        crumbs={[{ label: "Contact", href: "/contact" }]}
      />

      <Section tone="ivory" className="pt-0">
        <ul className="grid gap-px overflow-hidden rounded-card border border-line bg-line md:grid-cols-3">
          {channels.map((c) => (
            <li key={c.label} data-reveal className="bg-ivory">
              <a
                href={c.href}
                target={c.external ? "_blank" : undefined}
                rel={c.external ? "noopener noreferrer" : undefined}
                className="group/btn flex h-full flex-col gap-10 p-8 transition-colors hover:bg-white"
              >
                <span className="flex items-center justify-between">
                  <span className="text-label text-ink-2">{c.label}</span>
                  <ArrowUpRightIcon className="size-4" />
                </span>
                <span>
                  <span className="block text-[clamp(1.25rem,1.05rem+0.7vw,1.75rem)] leading-tight wrap-break-word text-ink">{c.value}</span>
                  <span className="mt-2 block text-sm text-ink-2">{c.note}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="studio" tone="dark">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow tone="light">Studio</Eyebrow>
            <p data-reveal className="mt-8 text-[clamp(2rem,1.5rem+2vw,3.5rem)] leading-[1.05] tracking-[-0.03em] text-white">
              {location.city}, <em className="font-serif">{location.region}</em>
            </p>
            <dl className="mt-10 grid grid-cols-2 gap-6">
              <div data-reveal>
                <dt className="text-micro text-on-dark-2 uppercase">Hours</dt>
                <dd className="mt-2 text-white">{contact.hours}</dd>
              </div>
              <div data-reveal>
                <dt className="text-micro text-on-dark-2 uppercase">Coordinates</dt>
                <dd className="mt-2 font-mono text-sm text-white">
                  {location.lat.toFixed(4)}° N, {location.lng.toFixed(4)}° E
                </dd>
              </div>
            </dl>
          </div>

          <div id="enquiry" className="scroll-mt-28 lg:col-span-6 lg:col-start-7">
            <div data-reveal className="rounded-card border border-line-dark p-8">
              <p className="text-label text-on-dark-2">Project enquiry</p>
              <p className="mt-5 text-xl text-white">The online enquiry form is being connected.</p>
              <p className="mt-3 text-on-dark-2">
                Until then, the quickest way to reach the studio is WhatsApp or a call — share your property type,
                location, approximate area and budget, and we&apos;ll take it from there.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={contact.whatsapp.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/btn inline-flex min-h-12 items-center gap-3 rounded-card bg-ivory px-6 font-medium text-ink"
                >
                  WhatsApp the studio <ArrowUpRightIcon />
                </a>
                <a href={contact.phonePrimary.href} className="inline-flex min-h-12 items-center rounded-card border border-line-dark px-6 text-white">
                  Call {contact.phonePrimary.display}
                </a>
              </div>
            </div>
          </div>
        </div>
      </Section>
      <RevealScope />
    </>
  );
}
