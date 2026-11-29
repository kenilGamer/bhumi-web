import type { Metadata } from "next";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { LocalBusinessJsonLd } from "@/components/seo/LocalBusinessJsonLd";
import { PageHero } from "@/components/layout/PageHero";
import { ArrowUpRightIcon } from "@/components/ui/Button";
import { Eyebrow, Section } from "@/components/ui/Section";
import { getSettings } from "@/lib/data/content";
import { RevealScope } from "@/components/motion/RevealScope";

export const metadata: Metadata = {
  title: "Contact — Start Your Project",
  description: "Talk to Bhumi Interior Design in Rajkot about your home, office or commercial interior.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const site = await getSettings();
  const { contact, location } = site;
  const channels = [
    { label: "Call", value: contact.phonePrimary.display, href: contact.phonePrimary.href, note: contact.phoneSecondary?.display ?? contact.hours },
    { label: "WhatsApp", value: "Message the studio", href: contact.whatsapp.href, note: contact.phonePrimary.display, external: true },
    { label: "Email", value: contact.email, href: `mailto:${contact.email}`, note: "We reply within working hours" },
  ];

  return (
    <>
      <PageHero
        index="07"
        eyebrow="Contact"
        title={{ before: "Let's design", italic: "your space" }}
        intro="Tell us about your property, timeline and budget, and we'll get in touch to arrange a first conversation."
        crumbs={[{ label: "Contact", href: "/contact" }]}
      />

      <Section id="enquiry" tone="ivory" className="scroll-mt-24 pt-0">
        <div className="grid gap-16 border-t border-line pt-14 lg:grid-cols-12 lg:gap-8">
          <aside className="lg:col-span-4">
            <Eyebrow index="01">Project enquiry</Eyebrow>
            <h2 data-reveal className="mt-6 text-[clamp(2rem,1.5rem+1.8vw,3.25rem)] leading-[1.05] tracking-[-0.03em]">
              Start your <em className="font-serif font-normal">project</em>
            </h2>
            <ol className="mt-10 flex flex-col border-t border-line">
              {[
                ["Share your brief", "Tell us about the property, timeline and budget."],
                ["We get in touch", "The studio reviews it and contacts you by phone or WhatsApp."],
                ["First meeting", "A conversation — and a site visit if it's a fit."],
              ].map(([t, d], i) => (
                <li data-reveal key={t} className="grid grid-cols-[2.5rem_1fr] gap-x-3 border-b border-line py-5">
                  <span className="font-mono text-xs text-ink-2">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="block font-medium text-ink">{t}</span>
                    <span className="mt-1 block text-sm text-ink-2">{d}</span>
                  </span>
                </li>
              ))}
            </ol>

            <p className="text-label mt-12 text-ink-2">Prefer to talk?</p>
            <ul className="mt-4 flex flex-col gap-2">
              {channels.map((c) => (
                <li key={c.label}>
                  <a
                    href={c.href}
                    target={c.external ? "_blank" : undefined}
                    rel={c.external ? "noopener noreferrer" : undefined}
                    className="group/btn flex items-center justify-between gap-4 rounded-card border border-line px-4 py-3 transition-colors hover:border-ink hover:bg-white"
                  >
                    <span>
                      <span className="text-micro block text-ink-2 uppercase">{c.label}</span>
                      <span className="block wrap-break-word text-ink">{c.value}</span>
                    </span>
                    <ArrowUpRightIcon />
                  </a>
                </li>
              ))}
            </ul>
          </aside>

          <div className="lg:col-span-7 lg:col-start-6">
            <EnquiryForm />
          </div>
        </div>
      </Section>

      <Section id="studio" tone="dark">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Eyebrow tone="light">Studio</Eyebrow>
            <p data-reveal className="mt-8 text-[clamp(2rem,1.5rem+2vw,3.5rem)] leading-[1.05] tracking-[-0.03em] text-white">
              {location.city}, <em className="font-serif">{location.region}</em>
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-6 self-end lg:col-span-5 lg:col-start-8">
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
      </Section>
      <RevealScope />
      <LocalBusinessJsonLd />
    </>
  );
}
