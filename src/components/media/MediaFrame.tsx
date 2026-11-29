import Image from "next/image";
import { getMediaByKey } from "@/lib/data/content";
import type { MediaAsset } from "@/lib/data/types";
import { cn } from "@/lib/cn";

/**
 * Image from the media library, by key (`id`) or as a resolved asset
 * (`media`). Fills its frame with object-cover at the asset's focus point.
 * `reveal` opts into the GSAP masked reveal. Renders nothing if the key no
 * longer exists, so deleting media never breaks a page.
 */
export async function MediaFrame({
  id,
  media,
  sizes,
  className,
  imgClassName,
  preload,
  reveal = true,
  caption,
  hover,
}: {
  id?: string;
  media?: MediaAsset | null;
  sizes: string;
  className?: string;
  imgClassName?: string;
  preload?: boolean;
  reveal?: boolean;
  caption?: string;
  /** Slow zoom on hover of the closest `.group`. */
  hover?: boolean;
}) {
  const m = media ?? (id ? await getMediaByKey(id) : null);
  if (!m) return <div aria-hidden="true" className={cn("bg-secondary", className)} />;
  return (
    <figure className={cn("relative overflow-hidden bg-secondary", className)} data-reveal={reveal ? "image" : undefined}>
      <Image
        src={m.src}
        alt={m.alt}
        fill
        sizes={sizes}
        preload={preload}
        fetchPriority={preload ? "high" : undefined}
        quality={80}
        className={cn(
          "object-cover",
          hover && "transition-transform duration-[1.4s] ease-arch group-hover:scale-[1.04]",
          imgClassName,
        )}
        style={{ objectPosition: m.focus }}
      />
      {caption && (
        <figcaption className="text-micro absolute bottom-0 left-0 bg-ivory/90 px-3 py-2 text-ink backdrop-blur-sm">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
