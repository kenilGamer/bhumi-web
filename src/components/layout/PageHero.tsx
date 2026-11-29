import type { ReactNode } from "react";
import { MediaFrame } from "@/components/media/MediaFrame";
import { Eyebrow, Heading, type RichHeading } from "@/components/ui/Section";
import type { MediaAsset } from "@/lib/data/types";
import { cn } from "@/lib/cn";
import { Breadcrumbs, type Crumb } from "./Breadcrumbs";

/**
 * Inner-page opening: breadcrumbs, label, oversized heading, intro and an
 * optional image set into the charcoal band below.
 */
export function PageHero({
  index,
  eyebrow,
  title,
  intro,
  image,
  crumbs,
  aside,
}: {
  index?: string;
  eyebrow: string;
  title: RichHeading | string;
  intro?: string;
  /** Media key or resolved asset */
  image?: string | MediaAsset | null;
  crumbs: Crumb[];
  aside?: ReactNode;
}) {
  return (
    <header className="relative bg-ivory">
      <div className="px-gutter pt-[calc(var(--header-h)+clamp(2rem,1rem+3vw,4rem))] pb-[clamp(3rem,2rem+3vw,5.5rem)] 2xl:px-16">
        <Breadcrumbs items={crumbs} />
        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Eyebrow index={index}>{eyebrow}</Eyebrow>
            <Heading
              as="h1"
              value={title}
              className="mt-6 text-[clamp(2.75rem,1.6rem+4.6vw,7rem)] leading-[0.98] font-normal tracking-[-0.035em]"
            />
          </div>
          {(intro || aside) && (
            <div data-reveal className="lg:col-span-4 lg:pb-3">
              {intro && <p className="text-lead text-ink-2">{intro}</p>}
              {aside}
            </div>
          )}
        </div>
      </div>
      {image && (
        <div className="relative px-gutter 2xl:px-16">
          <div aria-hidden="true" className="absolute inset-x-0 top-1/2 bottom-0 bg-deep" />
          <MediaFrame
            {...(typeof image === "string" ? { id: image } : { media: image })}
            preload
            sizes="(min-width: 1536px) 92vw, 96vw"
            className={cn("relative aspect-[16/9] rounded-card lg:aspect-[21/9]")}
          />
        </div>
      )}
    </header>
  );
}
