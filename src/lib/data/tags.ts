/** Cache tags for public content. The admin invalidates these on every change. */
export const TAGS = {
  settings: "settings",
  media: "media",
  services: "services",
  projects: "projects",
  testimonials: "testimonials",
  team: "team",
} as const;

export type Tag = (typeof TAGS)[keyof typeof TAGS];
