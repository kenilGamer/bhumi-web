import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "@/components/ui/Button";
import type { ProjectSummary } from "@/lib/data/types";
import { cn } from "@/lib/cn";

export function SampleBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "text-micro inline-flex items-center rounded-full border border-current px-2.5 py-1 uppercase",
        className,
      )}
      title="Sample entry — project details and imagery to be confirmed by the studio"
    >
      Sample
    </span>
  );
}

/**
 * Editorial project card. On hover the cover crossfades to the second gallery
 * image and settles in scale.
 */
export function ProjectCard({
  project,
  size = "md",
  priority,
  headingAs: Heading = "h3",
}: {
  project: ProjectSummary;
  size?: "lg" | "md" | "sm";
  priority?: boolean;
  /** Heading level for the title — h2 where no section heading precedes the grid. */
  headingAs?: "h2" | "h3";
}) {
  const cover = project.cover;
  const second = project.alternate;
  const aspect = size === "lg" ? "aspect-[4/3] lg:aspect-[16/11]" : size === "sm" ? "aspect-[4/5]" : "aspect-[5/4]";
  const sizes = size === "lg" ? "(min-width: 1024px) 66vw, 92vw" : "(min-width: 1024px) 40vw, 92vw";

  return (
    <article className="group">
      <Link href={`/projects/${project.slug}`} className="block">
        <div data-reveal="image" className={cn("relative overflow-hidden rounded-card bg-secondary", aspect)}>
          {cover && (
          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            sizes={sizes}
            preload={priority}
            fetchPriority={priority ? "high" : undefined}
            quality={80}
            className="object-cover transition-transform duration-[1.4s] ease-arch group-hover:scale-[1.04]"
            style={{ objectPosition: cover.focus }}
          />
          )}
          {second && (
            <Image
              src={second.src}
              alt=""
              aria-hidden
              fill
              sizes={sizes}
              quality={80}
              className="scale-[1.06] object-cover opacity-0 transition-[opacity,transform] duration-[1s] ease-arch group-hover:scale-100 group-hover:opacity-100"
              style={{ objectPosition: second.focus }}
            />
          )}
          <div className="absolute top-4 left-4 flex gap-2">
            <span className="text-micro rounded-full bg-ivory/90 px-2.5 py-1 text-ink uppercase backdrop-blur-sm">
              {project.category}
            </span>
            {project.sample && <SampleBadge className="border-white/70 bg-black/30 text-white backdrop-blur-sm" />}
          </div>
          <span className="absolute right-4 bottom-4 flex size-12 translate-y-2 items-center justify-center rounded-full bg-ivory text-ink opacity-0 transition-all duration-500 ease-arch group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRightIcon />
          </span>
        </div>

        <div data-reveal className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div>
            <Heading
              className={cn(
                "leading-tight tracking-[-0.02em] text-ink",
                size === "lg" ? "text-[clamp(1.75rem,1.3rem+1.4vw,2.75rem)]" : "text-[clamp(1.375rem,1.15rem+0.7vw,1.875rem)]",
              )}
            >
              {project.title}
            </Heading>
            <p className="mt-1.5 text-sm text-ink-2">{project.location}</p>
          </div>
          <dl className="text-micro grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 uppercase sm:shrink-0 sm:grid-cols-2 sm:text-right">
            <dt className="text-ink-2">Type</dt>
            <dd className="text-ink">{project.propertyType}</dd>
            <dt className="text-ink-2">Style</dt>
            <dd className="text-ink">{project.style}</dd>
          </dl>
        </div>
      </Link>
    </article>
  );
}
