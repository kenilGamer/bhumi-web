import "server-only";
import { createHash } from "node:crypto";

/** Salted SHA-256 of the client IP — the raw IP is never stored. */
export function hashIp(ip: string | null) {
  if (!ip) return null;
  const salt = process.env.IP_HASH_SALT;
  if (!salt) throw new Error("IP_HASH_SALT is not set");
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export function clientIp(headers: Headers) {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return headers.get("x-real-ip") ?? null;
}

/**
 * Short-window burst limiter (per server instance). The durable hourly limit
 * is enforced in the database by counting recent leads for the same IP hash.
 */
const hits = new Map<string, number[]>();
export function burstLimited(key: string, limit = 3, windowMs = 60_000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5_000) {
    for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
  }
  return recent.length > limit;
}

/** Heuristics for obvious bot submissions. */
export function looksLikeSpam(input: { website?: string; elapsedMs?: number; description: string; fullName: string }) {
  if (input.website) return "honeypot";
  if (input.elapsedMs !== undefined && input.elapsedMs < 2500) return "too-fast";
  const links = input.description.match(/https?:\/\/|www\./gi)?.length ?? 0;
  if (links > 2) return "links";
  if (/https?:\/\/|www\./i.test(input.fullName)) return "link-in-name";
  return null;
}
