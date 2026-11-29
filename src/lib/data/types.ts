/** Plain, serialisable view models shared by server and client components. */

export type ServiceIcon = "residential" | "commercial" | "kitchen" | "planning" | "turnkey" | "renovation";
export const SERVICE_ICONS: ServiceIcon[] = ["residential", "commercial", "kitchen", "planning", "turnkey", "renovation"];

export type MediaAsset = {
  id: string;
  key: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  focus: string;
  caption: string | null;
  category: string | null;
  kind: "PHOTO" | "RENDER" | "PLACEHOLDER";
  watermark: boolean;
  provenance: string;
};

export type ServiceSummary = {
  slug: string;
  index: string;
  title: string;
  icon: ServiceIcon;
  short: string;
  image: MediaAsset | null;
};

export type ServiceDetail = ServiceSummary & {
  intro: string;
  includes: { title: string; text: string }[];
  idealFor: string[];
  deliverables: string[];
  relatedCategories: string[];
  gallery: MediaAsset[];
  seoTitle: string | null;
  seoDescription: string | null;
};

export type ProjectSummary = {
  slug: string;
  title: string;
  sample: boolean;
  featured: boolean;
  category: string;
  location: string;
  propertyType: string;
  style: string;
  cover: MediaAsset | null;
  /** Second image used for the hover crossfade */
  alternate: MediaAsset | null;
};

export type ProjectDetail = ProjectSummary & {
  area: string;
  year: string;
  summary: string;
  requirements: string[];
  concept: string;
  materials: { name: string; use: string }[];
  gallery: { media: MediaAsset; space: string; caption: string | null }[];
  execution: string;
  result: string;
  services: string[];
  seoTitle: string | null;
  seoDescription: string | null;
};

export type TestimonialView = {
  id: string;
  quote: string;
  name: string;
  project: string | null;
  photo: MediaAsset | null;
};

export type TeamMemberView = {
  id: string;
  name: string;
  role: string;
  bio: string | null;
  photo: MediaAsset | null;
};

export type PhoneLink = { display: string; href: string };

export type SiteInfo = {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  url: string;
  locale: string;
  location: {
    addressLine: string | null;
    city: string;
    region: string;
    regionCode: string;
    country: string;
    countryCode: string;
    lat: number;
    lng: number;
    timeZone: string;
    timeZoneLabel: string;
  };
  contact: {
    phonePrimary: PhoneLink;
    phoneSecondary: PhoneLink | null;
    whatsapp: { number: string; href: string };
    email: string;
    hours: string;
  };
  social: { label: string; href: string }[];
  seo: { title: string | null; description: string | null };
};
