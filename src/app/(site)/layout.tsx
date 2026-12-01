import { Suspense } from "react";
import { SiteEffects } from "@/components/enquiry/SiteEffects";
import { WhatsAppButton } from "@/components/enquiry/WhatsAppButton";
import { Footer } from "@/components/layout/Footer";
import { HeaderFallback } from "@/components/layout/HeaderFallback";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { SiteProvider } from "@/components/site/SiteContext";
import { getSettings } from "@/lib/data/content";

/** Public website chrome: header, footer, smooth scrolling, WhatsApp shortcut. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const site = await getSettings();
  return (
    <SiteProvider value={site}>
      <a
        href="#main"
        className="sr-only z-[60] rounded-control bg-primary px-4 py-3 text-ivory focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <SmoothScroll>
        {/* usePathname() suspends in the instant-navigation shell of dynamic routes */}
        <Suspense fallback={<HeaderFallback />}>
          <SiteHeader />
        </Suspense>
        {/* above the footer, which can sit beneath it as a curtain (FooterMotion) */}
        <main id="main" tabIndex={-1} className="relative z-[1] bg-background focus:outline-none">
          {children}
        </main>
        <Footer />
        <WhatsAppButton />
        <SiteEffects />
      </SmoothScroll>
    </SiteProvider>
  );
}
