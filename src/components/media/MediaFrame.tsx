import Image from "next/image";
import { getMedia } from "@/content/media";
import { cn } from "@/lib/cn";

/**
 * Image resolved from the media registry by id. Fills its frame (object-cover
 * with the asset's focus point). `reveal` opts into the GSAP masked reveal.
 */
export function MediaFrame({
  id,
  sizes,
  className,
  imgClassName,
  preload,
  reveal = true,
  caption,
  hover,
}: {
  id: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  preload?: boolean;
  reveal?: boolean;
  caption?: string;
  /** Slow zoom on hover of the closest `.group`. */
  hover?: boolean;
}) {
  const m = getMedia(id);
  return (
    <figure className={cn("relative overflow-hidden bg-secondary", className)} data-reveal={reveal ? "image" : undefined}>
      <Image
        src={m.src}
        alt={m.alt}
        fill
        sizes={sizes}
        preload={preload}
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
