import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { DetailFallback } from "@/components/layout/DetailFallback";
import { MediaFrame } from "@/components/media/MediaFrame";
import { FinalCta } from "@/components/sections/FinalCta";
import { ArrowIcon } from "@/components/ui/Button";
import { articles, formatDate, getArticle, type Block } from "@/content/insights";
import { getMediaByKey, getSettings } from "@/lib/data/content";
import { RevealScope } from "@/components/motion/RevealScope";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getArticle((await params).slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.excerpt,
    alternates: { canonical: `/insights/${a.slug}` },
    openGraph: { type: "article", publishedTime: a.date, images: [(await getMediaByKey(a.cover))?.src ?? ""].filter(Boolean) },
  };
}

function Render({ block }: { block: Block }) {
  switch (block.type) {
    case "h2":
      return <h2 className="mt-14 text-[clamp(1.5rem,1.25rem+0.8vw,2.125rem)] leading-tight tracking-[-0.02em] text-ink">{block.text}</h2>;
    case "list":
      return (
        <ul className="mt-6 flex flex-col border-t border-line">
          {block.items.map((i) => (
            <li key={i} className="flex gap-4 border-b border-line py-3">
              <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 bg-ink" />
              {i}
            </li>
          ))}
        </ul>
      );
    case "quote":
      return (
        <blockquote className="my-12 border-l border-ink pl-6 font-serif text-[clamp(1.5rem,1.2rem+1vw,2.25rem)] leading-snug text-ink italic">
          {block.text}
        </blockquote>
      );
    default:
      return <p className="mt-6">{block.text}</p>;
  }
}

async function ArticleDetail({ slug }: { slug: string }) {
  const a = getArticle(slug);
  if (!a) notFound();
  const more = articles.filter((x) => x.slug !== a.slug);
  const [site, cover] = await Promise.all([getSettings(), getMediaByKey(a.cover)]);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.excerpt,
    datePublished: a.date,
    image: cover ? new URL(cover.src, site.url).toString() : undefined,
    author: { "@type": "Organization", name: site.name },
    publisher: { "@type": "Organization", name: site.name },
  };

  return (
    <>
      <article className="bg-ivory">
        <header className="px-gutter pt-[calc(var(--header-h)+clamp(2rem,1rem+3vw,4rem))] 2xl:px-16">
          <Breadcrumbs
            items={[
              { label: "Insights", href: "/insights" },
              { label: a.title, href: `/insights/${a.slug}` },
            ]}
          />
          <div className="mx-auto mt-14 max-w-4xl text-center">
            <p className="text-micro text-ink-2 uppercase">
              {a.category} · <time dateTime={a.date}>{formatDate(a.date)}</time> · {a.readingMinutes} min read
            </p>
            <h1 className="mt-6 text-[clamp(2.5rem,1.5rem+3.6vw,5.5rem)] leading-[1] font-normal tracking-[-0.04em]">{a.title}</h1>
            <p className="text-lead mx-auto mt-6 max-w-[52ch] text-ink-2">{a.excerpt}</p>
          </div>
          <MediaFrame id={a.cover} preload sizes="(min-width: 1280px) 80vw, 92vw" className="mx-auto mt-14 aspect-[16/9] max-w-6xl rounded-card" />
        </header>
        <div className="px-gutter py-[clamp(3rem,2rem+4vw,6rem)] 2xl:px-16">
          <div className="mx-auto max-w-[68ch] text-[1.0625rem] leading-[1.75] text-ink-2">
            {a.body.map((b, i) => (
              <Render key={i} block={b} />
            ))}
            <p className="mt-14 border-t border-line pt-6 text-sm">
              Planning a project? <Link href="/contact#enquiry" className="text-ink underline underline-offset-4">Tell us about it</Link>.
            </p>
          </div>
        </div>
      </article>

      <section aria-label="More insights" className="bg-background px-gutter py-20 2xl:px-16">
        <div className="grid gap-px overflow-hidden rounded-card border border-line bg-line md:grid-cols-2">
          {more.map((m) => (
            <Link key={m.slug} href={`/insights/${m.slug}`} className="group/btn flex flex-col gap-4 bg-background p-8 transition-colors hover:bg-ivory">
              <span className="text-micro text-ink-2 uppercase">{m.category}</span>
              <span className="text-2xl leading-tight tracking-[-0.02em]">{m.title}</span>
              <span className="mt-auto inline-flex items-center gap-2 text-sm font-medium">
                Read <ArrowIcon />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <FinalCta />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <RevealScope />
    </>
  );
}

/**
 * The params read lives inside Suspense so the route's shared App Shell stays
 * URL-independent (Partial Prefetching → instant navigation). Known slugs are
 * still fully prerendered at build time via generateStaticParams.
 */
export default function ArticlePage({ params }: Props) {
  return (
    <Suspense fallback={<DetailFallback />}>
      {params.then(({ slug }) => (
        <ArticleDetail slug={slug} />
      ))}
    </Suspense>
  );
}
