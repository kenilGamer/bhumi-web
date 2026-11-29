import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import { getSettings } from "@/lib/data/content";
import "lenis/dist/lenis.css";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
  weight: ["400", "500", "600"],
});
const serif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-serif-accent",
  display: "swap",
  weight: "400",
  style: ["normal", "italic"],
});

/** Site-wide defaults; titles and descriptions come from Admin → Website settings. */
export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(s.url),
    title: {
      default: s.seo.title ?? `${s.name} — Interior Designers in ${s.location.city}, ${s.location.region}`,
      template: `%s — ${s.name}`,
    },
    description: s.seo.description ?? s.description,
    applicationName: s.name,
    formatDetection: { telephone: false },
    openGraph: { type: "website", locale: s.locale, siteName: s.name },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = {
  themeColor: "#f5f3ef",
};

/**
 * Before first paint (only if motion is allowed): `reveal` pre-hides scroll
 * reveal targets, `motion` pre-hides the homepage hero intro. Both are removed
 * by GSAP on takeover, or after 4s as a safety net if scripts fail.
 */
const motionBootstrap = `(function(){try{var d=document.documentElement;if(location.pathname.indexOf("/admin")===0||matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.classList.add("reveal");if(location.pathname==="/")d.classList.add("motion");setTimeout(function(){d.classList.remove("motion","reveal")},4000)}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-IN"
      className={`${inter.variable} ${mono.variable} ${serif.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionBootstrap }} />
      </head>
      <body className="min-h-svh">
        {children}
      </body>
    </html>
  );
}
