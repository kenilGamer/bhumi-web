import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { RevealScope } from "@/components/motion/RevealScope";
import { ArrowUpRightIcon } from "@/components/ui/Button";
import { primaryNav, quoteHref } from "@/content/navigation";
import { getServices, getSettings } from "@/lib/data/content";
import { FooterMotion } from "./FooterMotion";
import { Year } from "./Year";

export async function Footer() {
  const [site, services] = await Promise.all([getSettings(), getServices()]);
  const { contact, location } = site;
  return (
    <footer id="site-footer" className="relative overflow-hidden bg-deep text-on-dark">
      {/* cursor spotlight (see FooterMotion) */}
      <div aria-hidden="true" data-footer-spot className="pointer-events-none absolute inset-0" />
      <div data-footer-layer className="relative px-gutter pt-[clamp(4rem,3rem+4vw,7rem)] pb-10 2xl:px-16">
        {/* top: brand + CTA */}
        <div className="grid gap-12 border-b border-line-dark pb-16 lg:grid-cols-12">
          <div data-reveal className="lg:col-span-5">
            <Link href="/" className="inline-block rounded-card text-white">
              <Logo />
              <span className="sr-only"> — home</span>
            </Link>
            <p className="mt-6 max-w-[38ch] text-on-dark-2">{site.description}</p>
          </div>
          <div data-reveal className="flex flex-col items-start gap-6 lg:col-span-7 lg:items-end">
            <p className="text-[clamp(1.75rem,1.2rem+2vw,3rem)] leading-tight tracking-[-0.02em] lg:text-right">
              Have a space in mind?{" "}
              <em className="font-serif font-normal text-white">Let&apos;s talk.</em>
            </p>
            <Link
              href={quoteHref}
              className="group/btn inline-flex min-h-13 items-center gap-3 rounded-card bg-ivory px-7 font-medium text-ink transition-colors hover:bg-white"
            >
              Start Your Project
              <ArrowUpRightIcon />
            </Link>
          </div>
        </div>

        {/* columns */}
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12">
          <nav aria-label="Footer" className="lg:col-span-3">
            <p className="text-label mb-5 text-on-dark-2">Studio</p>
            <ul className="flex flex-col gap-3">
              {primaryNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-on-dark transition-colors hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="lg:col-span-3">
            <p className="text-label mb-5 text-on-dark-2">Services</p>
            <ul className="flex flex-col gap-3">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`} className="text-on-dark transition-colors hover:text-white">
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <address className="not-italic lg:col-span-3">
            <p className="text-label mb-5 text-on-dark-2">Contact</p>
            <ul className="flex flex-col gap-3">
              <li>
                <a href={contact.phonePrimary.href} className="hover:text-white">
                  {contact.phonePrimary.display}
                </a>
              </li>
              {contact.phoneSecondary && (
                <li>
                  <a href={contact.phoneSecondary.href} className="hover:text-white">
                    {contact.phoneSecondary.display}
                  </a>
                </li>
              )}
              <li>
                <a href={contact.whatsapp.href} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  WhatsApp
                </a>
              </li>
              <li>
                <a href={`mailto:${contact.email}`} className="break-all hover:text-white">
                  {contact.email}
                </a>
              </li>
            </ul>
          </address>
          <div className="lg:col-span-3">
            <p className="text-label mb-5 text-on-dark-2">Studio hours</p>
            <p>{contact.hours}</p>
            <p className="mt-6 text-label mb-3 text-on-dark-2">Location</p>
            <p>
              {location.city}, {location.region}, {location.country}
            </p>
            <ul className="mt-6 flex gap-4">
              {site.social.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-white hover:underline">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* bottom */}
        <div className="text-micro flex flex-col gap-3 border-t border-line-dark pt-6 text-on-dark-2 uppercase sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <Year /> {site.name}. All rights reserved.
          </p>
          <p className="flex gap-6">
            <Link href="/privacy-policy" className="hover:text-white">
              Privacy Policy
            </Link>
            <span>
              {location.lat.toFixed(2)}° N · {location.lng.toFixed(2)}° E
            </span>
          </p>
        </div>
      </div>

      {/*
        oversized wordmark: letters are CSS generated content (data-letter), so it
        stays purely decorative; FooterMotion rises and lights them
      */}
      <div
        aria-hidden="true"
        data-wordmark
        data-footer-layer
        className="pointer-events-none relative -mb-[0.2em] flex px-gutter text-[24vw] leading-[0.8] font-medium tracking-[-0.05em] select-none 2xl:px-16"
      >
        {Array.from("BHUMI").map((ch, i) => (
          <span key={i} className="mt-[-0.12em] block overflow-hidden pt-[0.12em]">
            <span data-wm-letter data-letter={ch} className="block" />
          </span>
        ))}
      </div>
      <RevealScope />
      <FooterMotion />
    </footer>
  );
}
