/**
 * Hero content. The centrepiece is a concept visualisation of a pavilion
 * (supplied render) — a design study, not a completed client project, and
 * labelled as such. Scenes annotate its zones; lighting moods re-grade it.
 */

export type Material = {
  id: string;
  name: string;
  role: string;
  color: string;
  finish: string;
};

export const pavilionConcept = {
  index: "03",
  name: "Warm Curved Pavilion",
  summary:
    "A single sweeping roof wraps a glass-walled living, dining and library space. Fluted oak softens every corner; daylight and lamplight do the rest.",
  ideas: ["One continuous curved shell", "Full-height steel-framed glazing", "Layered warm lighting"],
};

export const pavilionMaterials: Material[] = [
  { id: "oak", name: "Fluted Oak", role: "Joinery", color: "#B07A45", finish: "Oiled" },
  { id: "plaster", name: "Lime Plaster", role: "Shell", color: "#ECE8E2", finish: "Matte" },
  { id: "travertine", name: "Travertine", role: "Floor", color: "#D8CDBE", finish: "Honed" },
  { id: "boucle", name: "Bouclé", role: "Upholstery", color: "#D6D2CB", finish: "Textured" },
  { id: "olive", name: "Olive Wool", role: "Accent", color: "#7D7A3E", finish: "Felted" },
  { id: "brass", name: "Brushed Brass", role: "Metal", color: "#B58A4C", finish: "Brushed" },
];

export type Scene = {
  id: string;
  index: string;
  title: string;
  caption: string;
  /** Hotspot position on the hero visual, in % of its width/height. */
  pin: { x: number; y: number };
};

/** Zones of the concept pavilion, annotated on the hero visual. */
export const scenes: Scene[] = [
  {
    id: "living",
    index: "01",
    title: "Living",
    caption: "Low lounge seating on a wool rug, opening onto the terrace edge.",
    pin: { x: 16, y: 60 },
  },
  {
    id: "dining",
    index: "02",
    title: "Dining",
    caption: "An eight-seat oak table under a halo pendant, behind full-height glazing.",
    pin: { x: 53, y: 54 },
  },
  {
    id: "library",
    index: "03",
    title: "Library Wall",
    caption: "Built-in oak shelving with concealed linear lighting and planting.",
    pin: { x: 68, y: 33 },
  },
  {
    id: "lounge",
    index: "04",
    title: "Reading Lounge",
    caption: "A pair of olive armchairs and a floor lamp at the curved corner.",
    pin: { x: 80, y: 66 },
  },
];

export const heroCopy = {
  label: "Interior Design Studio",
  headline: [
    { text: "Spaces", italic: false },
    { text: "That Feel", italic: false },
    { text: "Like Home", italic: "Home" },
  ],
  body: "Bespoke interior design for homes, offices, and commercial spaces that blend aesthetics, function and long-term value.",
  primaryCta: { label: "Start Your Project", href: "/contact#enquiry" },
  secondaryCta: { label: "Watch Studio Film" },
  modelLabel: "Concept pavilion — design visualisation, not a completed project",
} as const;

export type Lighting = {
  id: string;
  name: string;
  note: string;
  kelvin: number;
  /** CSS filter applied to the visualisation for this light mood. */
  filter: string;
  /** 0–1 strength of the warm interior glow overlay. */
  glow: number;
};

export const lightings: Lighting[] = [
  {
    id: "evening",
    name: "Evening",
    note: "Lamps, pendants and cove light only.",
    kelvin: 2700,
    filter: "none",
    glow: 1,
  },
  {
    id: "golden",
    name: "Golden Hour",
    note: "Low sun, warm lamps beginning to glow.",
    kelvin: 3200,
    filter: "saturate(1.06) sepia(0.14) brightness(1.04)",
    glow: 0.6,
  },
  {
    id: "day",
    name: "Daylight",
    note: "Soft, even north light through the glass.",
    kelvin: 5000,
    filter: "saturate(0.82) brightness(1.1) contrast(0.94) hue-rotate(-8deg)",
    glow: 0.1,
  },
];

export const heroVisual = {
  src: "/media/hero/Modern-Curved-Glass-Pavilion-Interior.png",
  width: 1524,
  height: 810,
  alt: "Concept visualisation: a curved white pavilion with fluted oak edges and full-height glazing, containing a lounge, an oak dining table and a lit library wall",
};

/** "Watch Studio Film" — temporary site walkthrough from the legacy library. */
export const film = {
  title: "Site walkthrough — completed apartment",
  note: "Temporary film from the studio's existing library. Audio removed. To be replaced by a studio film.",
  src: "/media/legacy/film/site-walkthrough-01.mp4",
  poster: "/media/legacy/film/site-walkthrough-01-poster.jpg",
  width: 720,
  height: 1280,
  durationLabel: "01:00 · Site walkthrough",
};
