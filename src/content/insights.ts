/**
 * Insights (journal). General design guidance written in the studio's voice —
 * DRAFTS for the studio to review and edit before launch. No statistics or
 * claims about specific projects.
 */
export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "list"; items: string[] }
  | { type: "quote"; text: string };

export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string; // ISO
  readingMinutes: number;
  cover: string; // media id
  body: Block[];
};

export const articles: Article[] = [
  {
    slug: "planning-a-modular-kitchen",
    title: "Planning a Modular Kitchen That Works Every Day",
    excerpt: "Start with how you cook, not with shutter colours. A practical order of decisions for a kitchen that stays easy to use.",
    category: "Kitchens",
    date: "2026-11-20",
    readingMinutes: 5,
    cover: "kitchen-marble-01",
    body: [
      { type: "p", text: "Most kitchen regrets come from decisions made in the wrong order. Shutter finishes are the fun part, but they are the last thing that should be decided." },
      { type: "h2", text: "1. Map how you cook" },
      { type: "p", text: "Note what you cook daily, what you cook for festivals and guests, and who is in the kitchen at the same time. A household that makes rotis twice a day needs a different counter than one that mostly reheats." },
      { type: "h2", text: "2. Fix the work zones" },
      { type: "list", items: ["Prep: the longest clear stretch of counter, near the sink", "Cook: hob with drawers for vessels directly below", "Clean: sink with space for a drying rack and dustbin underneath", "Store: tall units for dry goods away from heat"] },
      { type: "h2", text: "3. Plan storage by what you own" },
      { type: "p", text: "Count your large vessels, pressure cookers and steel containers. Deep drawers beat shelves for heavy items; corner units are worth the hardware if you will actually use them." },
      { type: "h2", text: "4. Choose finishes for heat, oil and water" },
      { type: "p", text: "Near the hob, prioritise surfaces that wipe clean easily. Backsplashes should run continuously without awkward joints behind the hob and sink." },
      { type: "quote", text: "A kitchen that is easy to clean stays beautiful far longer than one chosen only for how it looks on day one." },
    ],
  },
  {
    slug: "layering-light-at-home",
    title: "Layering Light: Why One Ceiling Light Is Never Enough",
    excerpt: "Ambient, task and accent light do different jobs. Combining them is the cheapest way to make a room feel designed.",
    category: "Lighting",
    date: "2026-11-12",
    readingMinutes: 4,
    cover: "bedroom-floating-bed-01",
    body: [
      { type: "p", text: "A single bright ceiling light flattens a room. Layered lighting gives depth, mood and the right light for each activity." },
      { type: "h2", text: "Three layers" },
      { type: "list", items: ["Ambient: soft general light — cove lighting or diffused ceiling fixtures", "Task: focused light where you read, cook or work", "Accent: light that picks out joinery, art or texture"] },
      { type: "h2", text: "Plan switching early" },
      { type: "p", text: "Decide which lights you want to control together before wiring starts. Bedside switches for the main light and separate circuits for cove lighting make a big difference in daily use." },
      { type: "h2", text: "Mind the colour temperature" },
      { type: "p", text: "Warm white (around 2700–3000K) feels relaxed in living rooms and bedrooms; neutral white suits kitchens and work areas. Mixing them carelessly in one room looks accidental." },
    ],
  },
  {
    slug: "materials-for-gujarat-homes",
    title: "Choosing Materials That Suit Gujarat Homes",
    excerpt: "Heat, dust and monsoon humidity are hard on interiors. How to pick finishes that look good and last.",
    category: "Materials",
    date: "2026-11-04",
    readingMinutes: 5,
    cover: "entrance-door-01",
    body: [
      { type: "p", text: "Materials that look perfect in a showroom can struggle in a real home through summer heat, dust and monsoon humidity. A few principles help." },
      { type: "h2", text: "Favour easy-clean surfaces where dust settles" },
      { type: "p", text: "Matte finishes hide fingerprints but can hold dust in texture; high gloss shows every mark. For heavy-use shutters, a fine-textured matte is often the best compromise." },
      { type: "h2", text: "Respect moisture" },
      { type: "list", items: ["Use moisture-resistant boards in kitchens and bathrooms", "Seal edges of joinery properly", "Leave ventilation behind wardrobes on external walls"] },
      { type: "h2", text: "Let natural materials age well" },
      { type: "p", text: "Stone, solid wood and good veneers develop character over time. Use them where touch and visibility matter most — entrances, tabletops, handrails — and practical laminates elsewhere." },
    ],
  },
];

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
