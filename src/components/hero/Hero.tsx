import { ButtonLink } from "@/components/ui/Button";
import { heroCopy } from "@/content/hero";
import { ExploreDialog } from "@/components/explore/ExploreDialog";
import { HeroCenterpiece } from "./HeroCenterpiece";
import { HeroMotion } from "./HeroMotion";
import { HeroPanels } from "./HeroPanels";
import { HeroStateProvider } from "./HeroState";
import { ModelStats } from "./ModelStats";
import { SceneControls } from "./SceneControls";
import { StudioFilm } from "./StudioFilm";

const BRAND = "BHUMI".split("");

/**
 * Signature hero — Bhumi Concept 03.
 *
 * lg+: ivory field cut by a diagonal charcoal plane (53% → 32%); massive BHUMI
 * type top-right; the pavilion visual straddles the diagonal with zone
 * hotspots; slide index + dots on the right edge with a circular next control;
 * technical stats bottom-right; Concept / Material Library / Lighting
 * bottom-left.
 *
 * < lg: reconstructed stack — copy, then a full-bleed charcoal stage with a
 * slanted top edge (type, visual, controls, stats), then the panels.
 *
 * Text is server-rendered for LCP/SEO; GSAP choreography lives in HeroMotion.
 */
export function Hero() {
  return (
    <HeroStateProvider>
      <section id="hero" aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-ivory">
        <HeroMotion />

        {/* ---------- Editorial copy ---------- */}
        <div
          data-hero-copy
          className="relative z-10 flex flex-col px-gutter pt-[calc(var(--header-h)+2.5rem)] pb-14 sm:pt-[calc(var(--header-h)+4rem)] lg:min-h-svh lg:w-[34%] lg:px-0 lg:pt-[calc(var(--header-h)+3vh)] lg:pb-[5vh] lg:pl-[4.5%] xl:w-[33%]"
        >
          <span
            data-hero-rule
            aria-hidden="true"
            className="block h-px w-12 bg-ink [@media(min-width:64rem)_and_(max-height:56rem)]:hidden"
          />
          <p className="mt-7 flex items-center gap-5 text-[0.75rem] font-medium tracking-[0.35em] text-ink uppercase lg:mt-[3.5vh] lg:text-[0.8125rem] [@media(min-width:64rem)_and_(max-height:56rem)]:mt-0">
            <span data-hero-rise>{heroCopy.label}</span>
            <span data-hero-rule aria-hidden="true" className="h-px w-12 bg-ink" />
          </p>

          <h1
            id="hero-title"
            className="mt-8 text-[clamp(3rem,13vw,5.5rem)] leading-[1.02] font-normal tracking-[-0.035em] text-ink lg:mt-[4vh] lg:text-[min(4.9vw,9.5vh)]"
          >
            {heroCopy.headline.map((line) => {
              const italic = line.italic;
              const before = italic ? line.text.split(italic)[0] : line.text;
              return (
                <span key={line.text} data-hero-line className="block overflow-hidden pb-[0.08em]">
                  <span className="block will-change-transform">
                    {before}
                    {italic && <em className="font-serif tracking-[-0.01em]">{italic}</em>}
                  </span>
                </span>
              );
            })}
          </h1>

          <p
            data-hero-rise
            className="mt-6 max-w-[30ch] text-[1.0625rem] leading-relaxed text-ink-2 lg:mt-[3vh] lg:text-[clamp(1rem,1.05vw,1.25rem)]"
          >
            {heroCopy.body}
          </p>

          <div data-hero-rise className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 lg:mt-[4vh]">
            <ButtonLink href={heroCopy.primaryCta.href} arrow="up-right" className="min-h-13 rounded-card px-7">
              {heroCopy.primaryCta.label}
            </ButtonLink>
            <StudioFilm label={heroCopy.secondaryCta.label} />
          </div>

          <HeroPanels className="mt-auto hidden pt-8 lg:block" />
        </div>

        {/* ---------- Stage (behind the copy on desktop, its own block on mobile) ---------- */}
        <div className="pointer-events-none relative flex flex-col px-[6%] pt-[24vw] pb-10 sm:pt-[20vw] lg:absolute lg:inset-0 lg:-z-10 lg:block lg:p-0">
          {/* charcoal plane */}
          <div
            data-hero-plane
            aria-hidden="true"
            className="absolute inset-0 bg-deep [clip-path:polygon(0%_6%,100%_0%,100%_100%,0%_100%)] lg:[clip-path:polygon(53%_0%,100%_0%,100%_100%,32%_100%)]"
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_62%_48%,#34302d_0%,transparent_70%)]" />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_bottom,transparent,rgb(0_0_0/0.4))]" />
            {/* architectural hairlines */}
            <div className="absolute inset-y-0 right-[9%] w-px bg-white/6" />
            <div className="absolute inset-x-0 bottom-[24%] h-px bg-white/5" />
          </div>

          {/* massive BHUMI typography, behind the model */}
          <div
            data-hero-bhumi
            aria-hidden="true"
            className="absolute top-[9vw] right-[6%] select-none sm:top-[7vw] lg:top-[10%] lg:right-auto lg:left-[50.5%]"
          >
            <p
              data-hero-bhumi-inner
              className="flex overflow-hidden text-[21vw] leading-[0.82] font-medium tracking-[-0.045em] text-[#eeece8] lg:text-[12.2vw]"
            >
              {BRAND.map((ch, i) => (
                <span key={i} data-hero-letter className="block">
                  {ch}
                </span>
              ))}
            </p>
          </div>

          <HeroCenterpiece className="relative mx-[-3%] lg:absolute lg:top-[19%] lg:left-[25%] lg:mx-0 lg:w-[min(62%,122vh)]" />

          {/* opt-in real-time 3D model (loads Three.js only when opened) */}
          <div data-hero-fade className="relative mt-6 self-start lg:absolute lg:top-[60%] lg:right-[4%] lg:mt-0">
            <ExploreDialog />
          </div>

          <SceneControls
            indexClassName="relative mt-10 sm:mt-12 lg:absolute lg:top-[25%] lg:right-[3.2%] lg:mt-0"
            nextClassName="relative -mt-12 size-12 self-end lg:absolute lg:top-[43%] lg:left-[86%] lg:mt-0 lg:size-[4.5rem]"
          />

          <ModelStats className="relative mt-8 border-t border-white/10 pt-6 lg:absolute lg:right-[4%] lg:bottom-[5.5%] lg:mt-0 lg:w-[38%] lg:border-0 lg:pt-0 2xl:w-[31%]" />
        </div>

        {/* mobile/tablet: panels after the stage */}
        <HeroPanels className="px-gutter pt-12 pb-16 lg:hidden" />
      </section>
    </HeroStateProvider>
  );
}
