/**
 * Services. Copy describes what the studio offers; it makes no claims about
 * numbers of projects, years or awards. Moves to the Service table in Phase 6.
 */
export type ServiceIcon = "residential" | "commercial" | "kitchen" | "planning" | "turnkey" | "renovation";

export type Service = {
  slug: string;
  index: string;
  title: string;
  icon: ServiceIcon;
  /** One line for cards. */
  short: string;
  /** Opening paragraph on the detail page. */
  intro: string;
  image: string; // media id
  gallery: string[]; // media ids
  includes: { title: string; text: string }[];
  idealFor: string[];
  deliverables: string[];
  /** Project categories shown as related work. */
  relatedCategories: string[];
};

export const services: Service[] = [
  {
    slug: "residential-interiors",
    index: "01",
    title: "Residential Interiors",
    icon: "residential",
    short: "Apartments, bungalows and villas designed around the way your family actually lives.",
    intro:
      "A home has to hold mornings, festivals, guests and quiet evenings. We plan every room around those routines first, then layer materials, light and joinery so the whole home reads as one considered space.",
    image: "bedroom-oak-wall-01",
    gallery: ["bedroom-floating-bed-01", "living-tv-wall-01", "foyer-mirror-01"],
    includes: [
      { title: "Room-by-room planning", text: "Furniture layouts, circulation and storage worked out before anything is built." },
      { title: "Material & finish palette", text: "Laminates, veneers, stone, paint and fabric selected together, with physical samples." },
      { title: "Custom joinery", text: "Wardrobes, TV walls, beds, mandirs and storage drawn to your measurements." },
      { title: "Lighting design", text: "Ambient, task and accent lighting planned with switching that makes sense." },
    ],
    idealFor: ["New apartments and bungalows", "Full-home redesigns", "Villas and duplexes"],
    deliverables: ["Space plans", "3D visualisations", "Joinery drawings", "Electrical & lighting layouts", "Material schedule"],
    relatedCategories: ["Residential"],
  },
  {
    slug: "commercial-interiors",
    index: "02",
    title: "Commercial Interiors",
    icon: "commercial",
    short: "Offices, cabins, showrooms and cafés that work hard and present your brand well.",
    intro:
      "Commercial spaces are judged in seconds and used for years. We balance first impressions with workflow, durability and maintenance, so the space keeps performing long after opening day.",
    image: "office-render-cabin-01",
    gallery: ["office-render-openplan-01", "office-render-reception-01", "cafe-slatted-01"],
    includes: [
      { title: "Workplace planning", text: "Workstations, cabins, meeting rooms and support spaces sized to your team." },
      { title: "Brand-led detailing", text: "Reception, feature walls and signage that carry your identity into the space." },
      { title: "Durable specification", text: "Finishes chosen for heavy use, easy cleaning and long service life." },
      { title: "Services coordination", text: "Lighting, data, HVAC and acoustic needs coordinated with the design." },
    ],
    idealFor: ["Corporate offices and cabins", "Showrooms and retail", "Cafés and restaurants"],
    deliverables: ["Space plans", "3D visualisations", "Working drawings", "Services layouts", "Bill of quantities"],
    relatedCategories: ["Commercial"],
  },
  {
    slug: "modular-kitchen",
    index: "03",
    title: "Modular Kitchen",
    icon: "kitchen",
    short: "Kitchens planned around how you cook — storage, workflow and finishes that last.",
    intro:
      "A good kitchen starts with how you cook, not with catalogue shutters. We plan the work triangle, storage for everyday and festival cooking, appliance positions and ventilation, then choose finishes that stand up to Indian kitchens.",
    image: "kitchen-yellow-01",
    gallery: ["kitchen-marble-01", "kitchen-dark-wood-01", "kitchen-teal-01"],
    includes: [
      { title: "Workflow planning", text: "Prep, cook and clean zones arranged for fewer steps and clear counters." },
      { title: "Storage design", text: "Tall units, corner solutions, drawers and pantry space sized to your utensils." },
      { title: "Hardware & shutters", text: "Hinges, channels and shutter finishes selected for daily heavy use." },
      { title: "Counter & backsplash", text: "Granite, quartz or stone with matching backsplash and edge details." },
    ],
    idealFor: ["New kitchens", "Kitchen renovations", "Open kitchens and breakfast counters"],
    deliverables: ["Kitchen layout", "Elevations", "3D views", "Hardware schedule", "Appliance & services plan"],
    relatedCategories: ["Kitchen"],
  },
  {
    slug: "space-planning",
    index: "04",
    title: "Space Planning",
    icon: "planning",
    short: "Layouts that make every square foot useful before a single material is chosen.",
    intro:
      "Most interiors succeed or fail on the plan. We study your floor plan, daylight and routines, and test several layouts so the final one gives you better flow, more storage and rooms that feel bigger than their size.",
    image: "office-render-openplan-01",
    gallery: ["office-render-workstation-01", "living-tv-unit-01"],
    includes: [
      { title: "Site measurement", text: "An accurate measured drawing of your space as it stands." },
      { title: "Layout options", text: "Two or three planning options compared side by side." },
      { title: "Furniture planning", text: "Sizes and positions of furniture and fixed joinery fixed early." },
      { title: "Circulation & storage", text: "Clear movement paths and storage built into the plan, not added later." },
    ],
    idealFor: ["New property purchases", "Homes that feel cramped", "Offices planning for growth"],
    deliverables: ["Measured drawing", "Layout options", "Final furniture plan"],
    relatedCategories: ["Residential", "Commercial"],
  },
  {
    slug: "turnkey-solutions",
    index: "05",
    title: "Turnkey Solutions",
    icon: "turnkey",
    short: "One team from design to handover — materials, vendors, site and schedule managed for you.",
    intro:
      "Turnkey means one point of responsibility. We design, procure, coordinate every trade on site and hand over a finished space, so you are not managing carpenters, electricians, painters and suppliers yourself.",
    image: "entrance-foyer-01",
    gallery: ["entrance-door-01", "wardrobe-arched-01", "bedroom-mustard-01"],
    includes: [
      { title: "Complete design package", text: "Everything from space planning to final detailing." },
      { title: "Procurement", text: "Materials, hardware, lighting and furniture sourced and tracked." },
      { title: "Site execution", text: "Civil, electrical, plumbing, carpentry, false ceiling and painting coordinated." },
      { title: "Quality checks & handover", text: "Snag lists closed out before the keys come back to you." },
    ],
    idealFor: ["Owners short on time", "Out-of-town or NRI owners", "Full-home and office fit-outs"],
    deliverables: ["Design package", "Project schedule", "Procurement tracking", "Site supervision", "Handover checklist"],
    relatedCategories: ["Residential", "Commercial", "Kitchen"],
  },
  {
    slug: "renovation-and-styling",
    index: "06",
    title: "Renovation & Styling",
    icon: "renovation",
    short: "Refresh what you have — new finishes, lighting and furnishing without starting from zero.",
    intro:
      "Not every space needs a full rebuild. We identify what to keep, what to refinish and what to replace, then bring the room together with lighting, soft furnishings and styling.",
    image: "living-tv-wall-02",
    gallery: ["bedroom-wallpaper-01", "mandir-01", "foyer-console-01"],
    includes: [
      { title: "Condition review", text: "What can stay, what can be refinished, what has to go." },
      { title: "Targeted upgrades", text: "Feature walls, ceilings, lighting and joinery updates where they matter most." },
      { title: "Soft furnishing", text: "Curtains, rugs, upholstery and cushions chosen as one palette." },
      { title: "Final styling", text: "Art, accessories and plants placed to finish the space." },
    ],
    idealFor: ["Older homes", "Rental-ready refreshes", "Single-room makeovers"],
    deliverables: ["Upgrade plan", "Finish & furnishing palette", "Styling list"],
    relatedCategories: ["Residential"],
  },
];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}
