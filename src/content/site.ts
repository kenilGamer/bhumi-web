/**
 * Business configuration.
 *
 * Contact details below were carried over from the previous Bhumi website
 * (Bhumi-old) and must be confirmed by the studio before launch. In Phase 6
 * these values move into the BusinessSettings table and become editable
 * from the admin dashboard; components read them only through this module.
 */
/** "+919624538770" → { display: "+91 96245 38770", href: "tel:+919624538770" } */
function phone(e164: string) {
  const d = e164.replace(/[^\d+]/g, "");
  const m = d.match(/^\+91(\d{5})(\d{5})$/);
  return { display: m ? `+91 ${m[1]} ${m[2]}` : d, href: `tel:${d}` };
}

// Configurable business numbers (public — shown on the site).
const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919624538770").replace(/\D/g, "");

export const site = {
  name: "Bhumi Interior Design",
  shortName: "Bhumi",
  tagline: "Interior Design Studio",
  description:
    "Bespoke interior design for homes, offices, and commercial spaces in Rajkot, Gujarat — blending aesthetics, function and long-term value.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en_IN",
  location: {
    city: "Rajkot",
    region: "Gujarat",
    regionCode: "GJ",
    country: "India",
    countryCode: "IN",
    // City-centre coordinates, used for technical labels only (not an address).
    lat: 22.3039,
    lng: 70.8022,
    timeZone: "Asia/Kolkata",
    timeZoneLabel: "IST",
  },
  contact: {
    phonePrimary: phone(process.env.NEXT_PUBLIC_BUSINESS_PHONE ?? "+919624538770"),
    phoneSecondary: phone("+919909858710"),
    whatsapp: {
      number: whatsappNumber,
      href: `https://wa.me/${whatsappNumber}`,
    },
    email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL ?? "bhumiinteriorsolution@gmail.com",
    hours: "Mon – Sat, 9:00 – 19:00",
  },
  social: [
    { label: "Instagram", href: "https://www.instagram.com/bhumi_interior_solution" },
  ],
} as const;

export type Site = typeof site;
