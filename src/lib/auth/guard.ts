import "server-only";
import { redirect } from "next/navigation";
import { can, type Permission } from "./permissions";
import { getSessionUser, type SessionUser } from "./session";

/**
 * Page/action guard. Redirects to the login page when signed out, to the
 * password page when a password change is required, and to the dashboard
 * (with a notice) when the role lacks the permission.
 */
export async function requireUser(permission?: Permission, opts?: { allowPasswordChange?: boolean }): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");
  if (user.mustChangePassword && !opts?.allowPasswordChange) redirect("/admin/account?first=1");
  if (permission && !can(user.role, permission)) redirect("/admin?denied=1");
  return user;
}

/** For Server Actions: returns an error result instead of redirecting. */
export async function authorize(permission: Permission): Promise<{ user: SessionUser } | { error: string }> {
  const user = await getSessionUser();
  if (!user) return { error: "Your session has expired. Please sign in again." };
  if (!can(user.role, permission)) return { error: "You don't have permission to do that." };
  return { user };
}
