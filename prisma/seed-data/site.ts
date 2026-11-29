import { site } from "../../src/content/site";

/** Initial SiteSettings row — afterwards edited in Admin → Settings. */
export const siteDefaults = {
  businessName: site.name,
  tagline: site.tagline,
  description: site.description,
  phonePrimary: site.contact.phonePrimary.href.replace("tel:", ""),
  phoneSecondary: site.contact.phoneSecondary.href.replace("tel:", ""),
  whatsapp: site.contact.whatsapp.number,
  email: site.contact.email,
  hours: site.contact.hours,
  addressLine: null,
  city: site.location.city,
  region: site.location.region,
  country: site.location.country,
  socials: [...site.social],
  seoTitle: null,
  seoDescription: null,
};
