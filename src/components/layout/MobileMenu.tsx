"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowIcon } from "@/components/ui/Button";
import { isActive, primaryNav, quoteHref } from "@/content/navigation";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { LocalTime } from "./LocalTime";

/**
 * Full-screen menu for phones and tablets. Designed as its own composition
 * (large serif index, contact block, quote CTA) rather than a shrunken
 * desktop nav. Focus is trapped while open; Escape closes.
 */
export function MobileMenu({
  open,
  onClose,
  pathname,
}: {
  open: boolean;
  onClose: () => void;
  pathname: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const focusables = () =>
      Array.from(
        document.querySelectorAll<HTMLElement>(
          'header button[aria-controls="mobile-menu"], #mobile-menu a, #mobile-menu button',
        ),
      );
    focusables()[1]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const els = focusables();
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      id="mobile-menu"
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      hidden={!open}
      className="fixed inset-x-0 top-16 bottom-0 z-50 overflow-y-auto bg-deep text-on-dark lg:top-24 min-[1440px]:hidden"
    >
      <div className="flex min-h-full flex-col px-gutter pt-6 pb-8">
        <nav aria-label="Mobile">
          <ul className="border-t border-line-dark">
            {primaryNav.map((item, i) => {
              const active = isActive(pathname, item.href);
              return (
                <li
                  key={item.href}
                  className="border-b border-line-dark motion-safe:animate-[menu-in_600ms_var(--ease-arch)_both]"
                  style={{ animationDelay: `${60 + i * 45}ms` }}
                >
                  <Link
                    href={item.href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className="flex items-center justify-between gap-4 py-4"
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="text-micro w-6 text-on-dark-2">{item.index}</span>
                      <span
                        className={cn(
                          "text-[clamp(2rem,1.4rem+3vw,3rem)] leading-none",
                          active ? "font-serif italic text-white" : "font-medium",
                        )}
                      >
                        {item.label}
                      </span>
                    </span>
                    <span className="text-micro hidden text-on-dark-2 uppercase sm:block">
                      {item.note}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto grid gap-8 pt-10 sm:grid-cols-2">
          <dl className="text-micro grid grid-cols-2 gap-4 uppercase text-on-dark-2">
            <div>
              <dt className="opacity-60">Studio</dt>
              <dd className="mt-1 text-on-dark">
                {site.location.city}, {site.location.region}
              </dd>
            </div>
            <div>
              <dt className="opacity-60">Local</dt>
              <dd className="mt-1 text-on-dark">
                <LocalTime />
              </dd>
            </div>
            <div>
              <dt className="opacity-60">Call</dt>
              <dd className="mt-1">
                <a className="text-on-dark underline-offset-4 hover:underline" href={site.contact.phonePrimary.href}>
                  {site.contact.phonePrimary.display}
                </a>
              </dd>
            </div>
            <div>
              <dt className="opacity-60">WhatsApp</dt>
              <dd className="mt-1">
                <a
                  className="text-on-dark underline-offset-4 hover:underline"
                  href={site.contact.whatsapp.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Message us
                </a>
              </dd>
            </div>
          </dl>
          <Link
            href={quoteHref}
            onClick={onClose}
            className="group/btn flex min-h-14 items-center justify-between self-end rounded-control bg-ivory px-5 font-medium text-ink"
          >
            Start Your Project
            <ArrowIcon />
          </Link>
        </div>
      </div>
    </div>
  );
}
