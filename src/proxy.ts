import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic admin gate: requests to /admin without a session cookie go to
 * the login page. The real check (session lookup + role) happens on every
 * admin page and Server Action — this only saves a round trip.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/admin") && pathname !== "/admin/login" && !request.cookies.has("bhumi_session")) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
