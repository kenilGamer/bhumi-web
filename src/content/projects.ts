/**
 * Projects — SAMPLE DATA.
 *
 * The studio has not yet supplied project names, locations, areas or years.
 * Every entry below is `sample: true`: names and metadata are placeholders,
 * and images come from the unverified legacy library (grouped by visual
 * continuity, see docs/asset-inventory.md). The UI labels these as samples.
 * Replace via the admin (Phase 6) — the shape mirrors the Project /
 * ProjectImage tables.
 */

export type ProjectCategory = "Residential" | "Commercial" | "Kitchen";

export type ProjectImage = { media: string; space: string; caption?: string };

export type Project = {
  slug: string;
  title: string;
  sample: boolean;
  featured: boolean;
  category: ProjectCategory;
  location: string;
  propertyType: string;
  area: string;
  style: string;
  year: string;
  summary: string;
  cover: string; // media id
  requirements: string[];
  concept: string;
  materials: { name: string; use: string }[];
  gallery: ProjectImage[];
  execution: string;
  result: string;
  services: string[]; // service slugs
};

export const projects: Project[] = [
  {
    slug: "nexus-villa",
    title: "Nexus Villa",
    sample: true,
    featured: true,
    category: "Residential",
    location: "Rajkot, Gujarat",
    propertyType: "Independent villa",
    area: "4,200 sq ft",
    style: "Warm contemporary",
    year: "Sample",
    summary:
      "A family villa organised around warm oak, quiet neutrals and layered lighting — calm bedrooms, a generous living room and joinery that hides everyday clutter.",
    cover: "bedroom-oak-wall-01",
    requirements: [
      "Bedrooms that feel like retreats, with plenty of wardrobe storage",
      "A living room that works for daily use and large family gatherings",
      "Low-maintenance finishes suited to Rajkot's dust and heat",
    ],
    concept:
      "Oak-toned panelling runs through the house as a single thread, framing headboards, TV walls and the entrance. Cove lighting replaces most ceiling fixtures so rooms glow rather than glare.",
    materials: [
      { name: "Oak veneer", use: "Headboard walls, wardrobes" },
      { name: "Matte laminate", use: "Wardrobe shutters" },
      { name: "Fluted panels", use: "TV wall, foyer" },
      { name: "Warm LED cove", use: "Ceilings and joinery" },
    ],
    gallery: [
      { media: "bedroom-oak-wall-01", space: "Master bedroom", caption: "Oak headboard wall with cove-lit ceiling" },
      { media: "bedroom-floating-bed-01", space: "Guest bedroom", caption: "Floating bed on a lit plinth" },
      { media: "living-tv-wall-01", space: "Living room", caption: "Backlit timber TV wall" },
      { media: "foyer-mirror-01", space: "Foyer", caption: "Round mirror, slats and floating bench" },
      { media: "entrance-door-01", space: "Entrance", caption: "Full-height veneer door" },
    ],
    execution:
      "Joinery was factory-made to site measurements and installed after the false ceiling and electrical work, keeping finishing time on site short.",
    result:
      "A home with one consistent material language from the front door to the bedrooms, and storage built into walls rather than added as furniture.",
    services: ["residential-interiors", "turnkey-solutions"],
  },
  {
    slug: "corporate-office-studio",
    title: "Corporate Office",
    sample: true,
    featured: true,
    category: "Commercial",
    location: "Rajkot, Gujarat",
    propertyType: "Office floor",
    area: "3,000 sq ft",
    style: "Modern corporate",
    year: "Sample",
    summary:
      "Director cabins, an open workplace and a client lounge, visualised in charcoal, marble and timber with slatted ceilings that tie the floor together.",
    cover: "office-render-cabin-01",
    requirements: [
      "Private cabins for directors with space for client meetings",
      "An open-plan team area with good daylight",
      "A reception and lounge that present the company well",
    ],
    concept:
      "A timber-slat ceiling and charcoal palette unify cabins and open areas; glass partitions keep daylight moving through the floor while giving cabins acoustic privacy.",
    materials: [
      { name: "Timber slat ceiling", use: "Cabins and lounge" },
      { name: "Marble-effect panels", use: "Feature walls" },
      { name: "Glass partitions", use: "Cabins and meeting room" },
      { name: "Stone cladding", use: "Open-plan feature wall" },
    ],
    gallery: [
      { media: "office-render-cabin-01", space: "Director cabin", caption: "Design visualisation" },
      { media: "office-render-openplan-01", space: "Open plan", caption: "Design visualisation" },
      { media: "office-render-conference-01", space: "Cabin", caption: "Design visualisation" },
      { media: "office-render-reception-01", space: "Lounge", caption: "Design visualisation" },
      { media: "office-render-lounge-01", space: "Waiting area", caption: "Design visualisation" },
      { media: "office-render-corridor-01", space: "Corridor", caption: "Design visualisation" },
    ],
    execution: "Shown here as design visualisations. Execution details to be added when confirmed by the studio.",
    result: "A workplace with a clear hierarchy of spaces and one consistent material story.",
    services: ["commercial-interiors", "space-planning"],
  },
  {
    slug: "monochrome-residence",
    title: "Monochrome Residence",
    sample: true,
    featured: true,
    category: "Residential",
    location: "Gujarat",
    propertyType: "Apartment",
    area: "1,650 sq ft",
    style: "Graphic monochrome",
    year: "Sample",
    summary:
      "Bold diagonal laminate patterns in black and light grey turn wardrobes and bed walls into the main design feature.",
    cover: "bedroom-mono-wardrobe-02",
    requirements: ["Maximum wardrobe storage in compact bedrooms", "A distinctive look without loose décor"],
    concept: "Storage is the feature: diagonal cuts across black marble-effect and pale laminate make full-height wardrobes graphic.",
    materials: [
      { name: "Marble-effect laminate", use: "Wardrobe shutters" },
      { name: "Textured grey laminate", use: "Wall panelling" },
    ],
    gallery: [
      { media: "bedroom-mono-wardrobe-02", space: "Bedroom", caption: "Diagonal wardrobe pattern" },
      { media: "bedroom-mono-wardrobe-01", space: "Bedroom", caption: "Sliding wardrobe and dresser" },
      { media: "bedroom-mono-bed-01", space: "Bedroom", caption: "Platform bed at handover" },
    ],
    execution: "Photographed at handover on site; furniture still in protective wrap.",
    result: "Two bedrooms where the storage itself carries the design.",
    services: ["residential-interiors"],
  },
  {
    slug: "teal-kitchen-residence",
    title: "Teal Kitchen Residence",
    sample: true,
    featured: false,
    category: "Kitchen",
    location: "Gujarat",
    propertyType: "Apartment",
    area: "180 sq ft kitchen",
    style: "Fresh contemporary",
    year: "Sample",
    summary: "A bright modular kitchen in high-gloss teal and white with a warm wooden worktop.",
    cover: "kitchen-teal-01",
    requirements: ["Easy-clean surfaces", "More counter space", "A cheerful colour"],
    concept: "Teal base units ground the room while white glass-fronted wall units keep it light.",
    materials: [
      { name: "High-gloss acrylic", use: "Base shutters" },
      { name: "Glass shutters", use: "Wall units" },
      { name: "Wood worktop", use: "Breakfast counter" },
    ],
    gallery: [
      { media: "kitchen-teal-01", space: "Kitchen" },
      { media: "kitchen-teal-02", space: "Counter" },
    ],
    execution: "Details to be confirmed by the studio.",
    result: "A compact kitchen that reads larger and brighter.",
    services: ["modular-kitchen"],
  },
  {
    slug: "kitchen-collection",
    title: "Modular Kitchen Collection",
    sample: true,
    featured: false,
    category: "Kitchen",
    location: "Rajkot, Gujarat",
    propertyType: "Various homes",
    area: "—",
    style: "Varied",
    year: "Sample",
    summary: "A selection of modular kitchens — from sunny yellow galleys to dark wood-grain L-shapes.",
    cover: "kitchen-marble-01",
    requirements: ["Workflow-first layouts", "Durable shutters and hardware"],
    concept: "Each kitchen is planned around the client's cooking routine before shutters are chosen.",
    materials: [
      { name: "Acrylic & laminate shutters", use: "Cabinets" },
      { name: "Granite", use: "Counters" },
    ],
    gallery: [
      { media: "kitchen-marble-01", space: "Kitchen" },
      { media: "kitchen-yellow-01", space: "Galley kitchen" },
      { media: "kitchen-dark-wood-01", space: "L-shaped kitchen" },
    ],
    execution: "Details to be confirmed by the studio.",
    result: "Kitchens matched to each household rather than one catalogue look.",
    services: ["modular-kitchen"],
  },
  {
    slug: "timber-slat-cafe",
    title: "Timber Slat Café",
    sample: true,
    featured: false,
    category: "Commercial",
    location: "Gujarat",
    propertyType: "Café",
    area: "—",
    style: "Industrial warm",
    year: "Sample",
    summary: "A café wrapped in timber slats and black battens, with planting softening the edges.",
    cover: "cafe-slatted-01",
    requirements: ["Strong identity on a modest budget", "Durable seating areas"],
    concept: "Repeating slats on the ceiling and walls create rhythm and hide services.",
    materials: [
      { name: "Timber slats", use: "Ceiling" },
      { name: "Black battens", use: "Walls" },
    ],
    gallery: [{ media: "cafe-slatted-01", space: "Seating" }],
    execution: "Details to be confirmed by the studio.",
    result: "A memorable room built from simple, repeated elements.",
    services: ["commercial-interiors"],
  },
];

export const projectCategories: ProjectCategory[] = ["Residential", "Commercial", "Kitchen"];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function relatedProjects(project: Project, count = 3) {
  const same = projects.filter((p) => p.slug !== project.slug && p.category === project.category);
  const rest = projects.filter((p) => p.slug !== project.slug && p.category !== project.category);
  return [...same, ...rest].slice(0, count);
}
