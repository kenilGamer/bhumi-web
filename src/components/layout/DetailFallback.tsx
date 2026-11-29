/** Instant-navigation shell for detail pages while URL-specific content streams in. */
export function DetailFallback() {
  return (
    <div aria-busy="true" className="min-h-svh bg-ivory px-gutter pt-[calc(var(--header-h)+4rem)] 2xl:px-16">
      <div className="h-3 w-40 animate-pulse rounded-full bg-line/60" />
      <div className="mt-12 h-[clamp(3rem,6vw,7rem)] w-2/3 animate-pulse rounded-card bg-line/50" />
      <div className="mt-12 aspect-[21/9] w-full animate-pulse rounded-card bg-secondary" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
