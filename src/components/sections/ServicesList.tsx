"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRightIcon } from "@/components/ui/Button";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import type { ServiceSummary } from "@/lib/data/types";
import { cn } from "@/lib/cn";

/**
 * Indexed service rows. On desktop a sticky image panel crossfades to the
 * hovered/focused service; on mobile each row carries its own image.
 */
export function ServicesList({ services }: { services: ServiceSummary[] }) {
  const [active, setActive] = useState(0);

  return (
    <div className="mt-16 grid gap-10 lg:mt-24 lg:grid-cols-12">
      <ul className="border-t border-line-dark lg:col-span-7">
        {services.map((s, i) => {
          const on = i === active;
          const m = s.image;
          return (
            <li key={s.slug} data-reveal className="border-b border-line-dark">
              <Link
                href={`/services/${s.slug}`}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="group grid grid-cols-[2.5rem_1fr_auto] items-start gap-x-4 py-7 sm:grid-cols-[3rem_3.5rem_1fr_auto] sm:gap-x-6 lg:py-9"
              >
                <span className="pt-2 font-mono text-xs text-on-dark-2">{s.index}</span>
                <ServiceIcon
                  kind={s.icon}
                  className={cn("hidden size-11 transition-colors duration-500 sm:block", on ? "text-white" : "text-on-dark-2")}
                />
                <span className="flex flex-col">
                  <span
                    className={cn(
                      "text-[clamp(1.5rem,1.1rem+1.4vw,2.5rem)] leading-tight tracking-[-0.02em] transition-colors duration-500",
                      on ? "text-white" : "text-on-dark",
                    )}
                  >
                    {s.title}
                  </span>
                  <span
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-500 ease-arch lg:grid-rows-[0fr] lg:opacity-0",
                      on && "lg:grid-rows-[1fr] lg:opacity-100",
                    )}
                  >
                    <span className="overflow-hidden">
                      <span className="mt-3 block max-w-[46ch] text-on-dark-2">{s.short}</span>
                      <span className="text-label mt-4 inline-flex items-center gap-2 text-white">Explore service</span>
                    </span>
                  </span>
                  {/* mobile image */}
                  {m && (
                    <span className="relative mt-5 block aspect-[16/10] overflow-hidden rounded-card lg:hidden">
                      <Image src={m.src} alt="" fill sizes="90vw" className="object-cover" style={{ objectPosition: m.focus }} />
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    "mt-1 flex size-11 items-center justify-center rounded-full border transition-all duration-500",
                    on ? "border-white bg-white text-deep" : "border-line-dark text-on-dark group-hover:border-white",
                  )}
                >
                  <ArrowUpRightIcon />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* desktop image panel */}
      <div className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-28">
          <div data-reveal="image" className="relative aspect-[4/5] overflow-hidden rounded-card">
            {services.map((s, i) => {
              const m = s.image;
              if (!m) return null;
              return (
                <Image
                  key={s.slug}
                  src={m.src}
                  alt={i === active ? m.alt : ""}
                  aria-hidden={i !== active}
                  fill
                  sizes="40vw"
                  quality={80}
                  className={cn(
                    "object-cover transition-[opacity,transform] duration-[900ms] ease-arch",
                    i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0",
                  )}
                  style={{ objectPosition: m.focus }}
                />
              );
            })}
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/60 to-transparent p-6 pt-20">
              <p className="font-serif text-2xl text-white italic">{services[active]?.title}</p>
              <p className="font-mono text-xs text-white/70">
                {services[active]?.index} / {String(services.length).padStart(2, "0")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
