import type { NextConfig } from "next";

// Uploaded media lives on Cloudflare R2 in production (see src/lib/storage.ts).
const r2Host = (() => {
  try {
    return process.env.R2_PUBLIC_URL ? new URL(process.env.R2_PUBLIC_URL) : null;
  } catch {
    return null;
  }
})();

/**
 * Security headers for every response. A nonce-based script CSP would force
 * every page to render dynamically, so the CSP here covers the directives
 * that don't need nonces (framing, base URI, form targets, plugins).
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Library media and the hero visual are versioned by filename.
      { source: "/media/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }] },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 80, 90],
    localPatterns: [
      { pathname: "/media/**", search: "" },
      { pathname: "/uploads/**", search: "" },
    ],
    remotePatterns: r2Host
      ? [{ protocol: r2Host.protocol.replace(":", "") as "https" | "http", hostname: r2Host.hostname, pathname: "/**" }]
      : [],
  },
};

export default nextConfig;
