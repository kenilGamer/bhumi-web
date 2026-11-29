import { Hero } from "@/components/hero/Hero";
import { AboutSection } from "@/components/sections/AboutSection";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { FinalCta } from "@/components/sections/FinalCta";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { StudioIntro } from "@/components/sections/StudioIntro";
import { Testimonials } from "@/components/sections/Testimonials";
import { RevealScope } from "@/components/motion/RevealScope";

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
    </>
  );
}
