import { getSettings } from "@/lib/data/content";

/**
 * schema.org LocalBusiness (HomeAndConstructionBusiness) + WebSite.
 * Built only from Website settings — no ratings, reviews, founding dates or
 * coordinates are claimed. Street address is included only when set.
 */
export async function LocalBusinessJsonLd() {
  const s = await getSettings();
  const url = s.url.replace(/\/$/, "");
  const business = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": `${url}/#business`,
    name: s.name,
    description: s.description,
    url,
    image: `${url}/opengraph-image.jpg`,
    logo: `${url}/apple-icon.png`,
    telephone: s.contact.phonePrimary.href.replace("tel:", ""),
    email: s.contact.email,
    address: {
      "@type": "PostalAddress",
      ...(s.location.addressLine ? { streetAddress: s.location.addressLine } : {}),
      addressLocality: s.location.city,
      addressRegion: s.location.region,
      addressCountry: s.location.countryCode,
    },
    areaServed: [{ "@type": "City", name: s.location.city }, { "@type": "State", name: s.location.region }],
    knowsAbout: ["Interior design", "Residential interiors", "Commercial interiors", "Modular kitchens", "Space planning", "Turnkey interior projects"],
    ...(s.social.length ? { sameAs: s.social.map((x) => x.href) } : {}),
  };
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${url}/#website`,
    name: s.name,
    url,
    publisher: { "@id": `${url}/#business` },
    inLanguage: "en-IN",
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }} />
    </>
  );
}
