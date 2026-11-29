/**
 * Media registry — the single place components resolve images from.
 *
 * Components reference media by id (e.g. getMedia("bedroom-oak-wall-01")),
 * never by file path, so assets can be swapped later — re-run the import
 * script, point an id at a new file, or (Phase 6) load the same shape from
 * the Media table / R2 — without touching components.
 */
import legacy from "./legacy-media.generated.json";

export type MediaCategory = "residential" | "commercial" | "kitchen" | "living" | "joinery";

export type MediaAsset = {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  category: MediaCategory;
  kind: "site-photo" | "render" | "placeholder";
  group: string | null;
  /** CSS object-position applied when a layout crops the image. */
  focus: string;
  /** Visible camera stamp retained as captured. Prefer for secondary placements. */
  watermark: "camera-stamp" | null;
  origin: string;
  provenance: "unverified" | "verified";
};

const registry = new Map<string, MediaAsset>(
  (legacy as MediaAsset[]).map((m) => [m.id, m]),
);

export function getMedia(id: string): MediaAsset {
  const m = registry.get(id);
  if (!m) throw new Error(`Unknown media id "${id}"`);
  return m;
}

export function findMedia(id: string): MediaAsset | undefined {
  return registry.get(id);
}

export function listMedia(filter?: Partial<Pick<MediaAsset, "category" | "group" | "kind">>) {
  return [...registry.values()].filter(
    (m) =>
      (!filter?.category || m.category === filter.category) &&
      (!filter?.group || m.group === filter.group) &&
      (!filter?.kind || m.kind === filter.kind),
  );
}

export const film = {
  title: "Site walkthrough — completed apartment",
  note: "Temporary film from the studio's existing library. Audio removed. To be replaced by a studio film.",
  src: "/media/legacy/film/site-walkthrough-01.mp4",
  poster: "/media/legacy/film/site-walkthrough-01-poster.jpg",
  width: 720,
  height: 1280,
  durationLabel: "01:00 · Site walkthrough",
};
