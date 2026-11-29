import "server-only";
import { AwsClient } from "aws4fetch";
import fs from "node:fs/promises";
import path from "node:path";

/**
 * File storage for uploaded media.
 *
 *  - Cloudflare R2 (S3-compatible) when R2_* variables are set — required in
 *    production, where the server filesystem is read-only/ephemeral.
 *  - Local `storage/uploads/` otherwise (development only), served by the
 *    /uploads/[...path] route handler — files added to `public/` after start
 *    are not served by `next start`, so local uploads live outside it.
 */
type Stored = { url: string; storageKey: string };

export const LOCAL_ROOT = path.join(process.cwd(), "storage", "uploads");

function r2() {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_URL } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET || !R2_PUBLIC_URL) return null;
  return {
    client: new AwsClient({ accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY, service: "s3", region: "auto" }),
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}`,
    publicUrl: R2_PUBLIC_URL.replace(/\/$/, ""),
  };
}

export const storageMode = () => (r2() ? "r2" : "local");

export async function putFile(key: string, body: Buffer, contentType: string): Promise<Stored> {
  const remote = r2();
  if (remote) {
    const res = await remote.client.fetch(`${remote.endpoint}/${key}`, {
      method: "PUT",
      body: new Uint8Array(body),
      headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=31536000, immutable" },
    });
    if (!res.ok) throw new Error(`R2 upload failed (${res.status})`);
    return { url: `${remote.publicUrl}/${key}`, storageKey: `r2:${key}` };
  }
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_LOCAL_UPLOADS !== "1") {
    throw new Error("No object storage configured. Set the R2_* environment variables.");
  }
  const dest = path.join(LOCAL_ROOT, key);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, body);
  return { url: `/uploads/${key}`, storageKey: `local:${key}` };
}

export async function removeFile(storageKey: string | null | undefined) {
  if (!storageKey) return; // legacy/static assets are never deleted from disk
  const [kind, key] = [storageKey.slice(0, storageKey.indexOf(":")), storageKey.slice(storageKey.indexOf(":") + 1)];
  if (kind === "r2") {
    const remote = r2();
    if (remote) await remote.client.fetch(`${remote.endpoint}/${key}`, { method: "DELETE" });
  } else if (kind === "local") {
    const file = path.resolve(LOCAL_ROOT, key);
    if (file.startsWith(LOCAL_ROOT + path.sep)) await fs.rm(file, { force: true });
  }
}
