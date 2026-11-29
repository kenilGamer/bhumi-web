import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export default function NotFound() {
  return (
    <main className="grid min-h-svh grid-rows-[auto_1fr_auto] bg-ivory px-gutter py-8 2xl:px-16">
      <Link href="/" className="w-fit text-ink">
        <Logo />
        <span className="sr-only"> — home</span>
      </Link>
      <div className="self-center">
        <p className="text-label text-ink-2">Error 404</p>
        <h1 className="mt-6 text-[clamp(3rem,1.6rem+6vw,8rem)] leading-[0.95] font-normal tracking-[-0.045em] text-ink">
          This room <em className="font-serif">doesn&apos;t exist.</em>
        </h1>
        <p className="text-lead mt-6 max-w-[40ch] text-ink-2">The page may have moved, or the link may be mistyped.</p>
        <nav aria-label="Suggestions" className="mt-10 flex flex-wrap gap-3">
          {[
            ["/", "Home"],
            ["/projects", "Projects"],
            ["/services", "Services"],
            ["/contact", "Contact"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="inline-flex min-h-12 items-center rounded-card border border-primary px-6 font-medium text-ink hover:bg-primary hover:text-ivory">
              {label}
            </Link>
          ))}
        </nav>
      </div>
      <p className="text-micro text-ink-2 uppercase">Bhumi Interior Design · Rajkot</p>
    </main>
  );
}
