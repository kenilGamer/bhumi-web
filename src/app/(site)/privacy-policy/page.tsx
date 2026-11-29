import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { RevealScope } from "@/components/motion/RevealScope";
import { site as staticSite } from "@/content/site";
import { getSettings } from "@/lib/data/content";
import { CONSENT_TEXT } from "@/lib/enquiry/schema";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${staticSite.name} collects, uses and protects the information you share through this website.`,
  alternates: { canonical: "/privacy-policy" },
};

const UPDATED = "29 November 2026";

export default async function PrivacyPolicyPage() {
  const site = await getSettings();
  const { contact } = site;
  const sections: { title: string; body: React.ReactNode }[] = [
    {
      title: "Who we are",
      body: (
        <p>
          This website is operated by {site.name}, an interior design studio in {site.location.city},{" "}
          {site.location.region}, {site.location.country}. Questions about this policy can be sent to{" "}
          <a href={`mailto:${contact.email}`}>{contact.email}</a>.
        </p>
      ),
    },
    {
      title: "What we collect",
      body: (
        <>
          <p>When you send a project enquiry, we collect the details you enter:</p>
          <ul>
            <li>your name, phone number and (optionally) email address;</li>
            <li>project details — project and property type, location, approximate area, budget range, expected start and your description.</li>
          </ul>
          <p>To protect the form from abuse and understand how people find us, we also record:</p>
          <ul>
            <li>a one-way hashed version of your IP address (the address itself is not stored);</li>
            <li>your browser&apos;s user-agent string;</li>
            <li>how you arrived at the site — campaign tags in the link (UTM parameters), the referring website and the first page you visited. This is kept in your browser for the session only and sent with your enquiry.</li>
          </ul>
          <p>We record your consent, the wording you agreed to and the time you agreed.</p>
        </>
      ),
    },
    {
      title: "How we use it",
      body: (
        <ul>
          <li>to respond to your enquiry by phone, WhatsApp or email;</li>
          <li>to plan, quote for and deliver your project if you go ahead;</li>
          <li>to keep a record of our conversations about your project;</li>
          <li>to prevent spam and misuse of the enquiry form.</li>
        </ul>
      ),
    },
    {
      title: "Your consent",
      body: (
        <>
          <p>Before sending an enquiry you are asked to confirm:</p>
          <blockquote>“{CONSENT_TEXT}”</blockquote>
          <p>You can withdraw this consent at any time by contacting us.</p>
        </>
      ),
    },
    {
      title: "Sharing",
      body: (
        <p>
          We do not sell your information. It is shared only with service providers that run this website for us —
          hosting, the database and the email service used to send enquiry notifications — and only as needed for
          them to provide that service.
        </p>
      ),
    },
    {
      title: "Cookies and tracking",
      body: (
        <p>
          This website does not use advertising or analytics cookies. Session storage in your browser is used only
          to remember how you arrived at the site until you send an enquiry or close the tab.
        </p>
      ),
    },
    {
      title: "Retention and your choices",
      body: (
        <p>
          We keep enquiry information for as long as it is needed to respond to you and to manage any resulting
          project. You can ask us to show you, correct or delete the information we hold about you by writing to{" "}
          <a href={`mailto:${contact.email}`}>{contact.email}</a> or calling{" "}
          <a href={contact.phonePrimary.href}>{contact.phonePrimary.display}</a>.
        </p>
      ),
    },
    {
      title: "Changes",
      body: <p>If we change this policy, the updated version will be published on this page with a new date.</p>,
    },
  ];

  return (
    <>
      <PageHero
        eyebrow="Legal"
        title={{ before: "Privacy", italic: "policy" }}
        intro={`Last updated ${UPDATED}.`}
        crumbs={[{ label: "Privacy Policy", href: "/privacy-policy" }]}
      />
      <section className="bg-ivory px-gutter pb-[clamp(4rem,3rem+4vw,8rem)] 2xl:px-16">
        <div className="mx-auto grid max-w-5xl gap-14 border-t border-line pt-14">
          {sections.map((s, i) => (
            <div key={s.title} data-reveal className="grid gap-4 md:grid-cols-[14rem_1fr] md:gap-10">
              <h2 className="text-lg font-medium text-ink">
                <span className="mr-3 font-mono text-xs text-ink-2">{String(i + 1).padStart(2, "0")}</span>
                {s.title}
              </h2>
              <div className="flex max-w-[64ch] flex-col gap-4 leading-relaxed text-ink-2 [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:border-l [&_blockquote]:border-ink [&_blockquote]:pl-4 [&_blockquote]:text-ink [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
                {s.body}
              </div>
            </div>
          ))}
        </div>
      </section>
      <RevealScope />
    </>
  );
}
