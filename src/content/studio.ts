/**
 * Studio content: introduction, philosophy, process, testimonials.
 * No invented statistics, awards, team members or reviews.
 */

export const studioIntro = {
  heading: { before: "Designing Spaces", italic: "Beyond", after: "Interiors" },
  lead: "Bhumi is an interior design studio in Rajkot. We design homes, offices and commercial spaces from the plan outward — layout first, then materials, light and joinery.",
  body: "Every project starts with how a space will be used day to day. From there we develop a clear concept, document it in drawings a site team can build from, and stay involved through execution so the finished room matches the design.",
  pillars: [
    { index: "01", title: "Plan first", text: "Good rooms start with good layouts — circulation, storage and light before finishes." },
    { index: "02", title: "Honest materials", text: "Wood, stone, laminate and fabric chosen for how they age, not just how they photograph." },
    { index: "03", title: "Built as drawn", text: "Detailed drawings and site coordination so execution matches the design." },
  ],
};

export const philosophy = {
  heading: "A home should feel like it was always meant to be that way.",
  paragraphs: [
    "We are not interested in trends that date in two years. We are interested in rooms that work every day — that are easy to clean, easy to live in and still feel calm years later.",
    "That means careful planning, a restrained palette, generous storage and light that changes with the time of day. Decoration comes last, and only where it earns its place.",
  ],
  approach: [
    { title: "Listen", text: "We start with your routines, your family and your budget, not a mood board." },
    { title: "Edit", text: "Fewer, better materials and details, repeated with intent." },
    { title: "Detail", text: "Joinery, lighting and junctions drawn properly so they can be built properly." },
    { title: "Deliver", text: "One team accountable from first sketch to handover." },
  ],
  expertise: [
    "Residential interiors",
    "Office & commercial fit-outs",
    "Modular kitchens",
    "Custom joinery & wardrobes",
    "False ceilings & lighting",
    "Space planning",
    "Turnkey execution",
    "Renovation & styling",
  ],
};

export type ProcessStep = {
  index: string;
  title: string;
  summary: string;
  details: string[];
  outcome: string;
};

export const processSteps: ProcessStep[] = [
  {
    index: "01",
    title: "Discovery",
    summary: "Understand customer requirements, lifestyle, property and budget.",
    details: ["Initial consultation", "Site visit and measurement", "Requirement and budget brief"],
    outcome: "A shared brief and a measured drawing of your space.",
  },
  {
    index: "02",
    title: "Concept",
    summary: "Develop initial design direction, layouts and materials.",
    details: ["Layout options", "Mood and material palette", "Concept presentation"],
    outcome: "An agreed layout and design direction.",
  },
  {
    index: "03",
    title: "Design Development",
    summary: "Prepare detailed design specifications and planning.",
    details: ["3D visualisations", "Joinery and ceiling drawings", "Electrical and lighting layouts", "Material schedule and estimate"],
    outcome: "A complete, buildable design package.",
  },
  {
    index: "04",
    title: "Execution",
    summary: "Coordinate materials, vendors and implementation.",
    details: ["Procurement and scheduling", "Site supervision", "Quality checks at each stage"],
    outcome: "The design built on site, on a clear schedule.",
  },
  {
    index: "05",
    title: "Handover",
    summary: "Deliver the completed interior space.",
    details: ["Snag list and corrections", "Final cleaning and styling", "Care and maintenance guidance"],
    outcome: "A finished space, ready to live or work in.",
  },
];

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  project: string;
  photo?: string;
  /** Only verified testimonials are ever rendered. */
  verified: boolean;
};

/** Empty until the studio supplies verified client feedback. */
export const testimonials: Testimonial[] = [];

export const verifiedTestimonials = () => testimonials.filter((t) => t.verified);
