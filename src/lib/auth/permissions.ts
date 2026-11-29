/**
 * Role-based permissions. Shared by server (enforcement) and client (hiding
 * controls the user can't use). Enforcement always happens on the server.
 *
 *   OWNER — everything, including users
 *   ADMIN — content, media, settings, all leads, export
 *   STAFF — leads (view, update, notes), dashboard
 */
export type Role = "OWNER" | "ADMIN" | "STAFF";

export type Permission =
  | "dashboard.view"
  | "leads.view"
  | "leads.update"
  | "leads.assign"
  | "leads.export"
  | "content.edit"
  | "media.edit"
  | "settings.edit"
  | "users.manage";

const MATRIX: Record<Role, Permission[]> = {
  OWNER: [
    "dashboard.view",
    "leads.view",
    "leads.update",
    "leads.assign",
    "leads.export",
    "content.edit",
    "media.edit",
    "settings.edit",
    "users.manage",
  ],
  ADMIN: [
    "dashboard.view",
    "leads.view",
    "leads.update",
    "leads.assign",
    "leads.export",
    "content.edit",
    "media.edit",
    "settings.edit",
  ],
  STAFF: ["dashboard.view", "leads.view", "leads.update"],
};

export function can(role: Role | null | undefined, permission: Permission) {
  return !!role && MATRIX[role].includes(permission);
}

export const ROLE_LABEL: Record<Role, string> = { OWNER: "Owner", ADMIN: "Admin", STAFF: "Staff" };
