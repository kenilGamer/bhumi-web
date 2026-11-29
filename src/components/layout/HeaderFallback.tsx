import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

/**
 * Static header shown only while the real (pathname-aware) SiteHeader is
 * suspended — i.e. in the shared App Shell of a dynamic route during instant
 * navigation. Same footprint, so nothing shifts when the real header appears.
 */
export function HeaderFallback() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ivory/95 text-ink backdrop-blur-md">
      <div className="flex h-16 items-center px-gutter lg:h-24 2xl:px-16">
        <Link href="/" className="rounded-card">
          <Logo />
            <span className="sr-only"> — home</span>
        </Link>
      </div>
    </header>
  );
}
