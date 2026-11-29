import type { Metadata } from "next";
import { Hero } from "@/components/hero/Hero";
import { LocalBusinessJsonLd } from "@/components/seo/LocalBusinessJsonLd";
import { AboutSection } from "@/components/sections/AboutSection";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { FinalCta } from "@/components/sections/FinalCta";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { StudioIntro } from "@/components/sections/StudioIntro";
import { Testimonials } from "@/components/sections/Testimonials";
import { RevealScope } from "@/components/motion/RevealScope";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return (
    <>
      <Hero />
      <StudioIntro />
      <ServicesSection />
      <FeaturedProjects />
      <AboutSection />
      <ProcessSection />
      <Testimonials />
      <FinalCta />
      <RevealScope />
      <LocalBusinessJsonLd />
    </>
  );
}
