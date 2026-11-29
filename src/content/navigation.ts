export type NavItem = {
  label: string;
  href: string;
  index: string;
  /** Short descriptor shown in the full-screen menu. */
  note: string;
  /** Inline in the desktop header only from 1440px; always in the menu. */
  wide?: boolean;
};

export const primaryNav: NavItem[] = [
  { index: "01", label: "Home", href: "/", note: "Studio index" },
  { index: "02", label: "Projects", href: "/projects", note: "Selected work" },
  { index: "03", label: "Services", href: "/services", note: "What we design" },
  { index: "04", label: "Process", href: "/process", note: "Five stages" },
  { index: "05", label: "About", href: "/about", note: "The studio" },
  { index: "06", label: "Insights", href: "/insights", note: "Journal", wide: true },
  { index: "07", label: "Contact", href: "/contact", note: "Start a project", wide: true },
];

export const quoteHref = "/contact#enquiry";

export function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
