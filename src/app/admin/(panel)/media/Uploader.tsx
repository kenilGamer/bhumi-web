"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { inputClass } from "@/components/admin/form";

const MAX_EDGE = 2400;

/** Downscale large photos in the browser so uploads stay small and fast. */
async function prepare(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 1.5 * 1024 * 1024) return file;
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.9));
  return blob ? new File([blob], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" }) : file;
}

export function Uploader() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [category, setCategory] = useState("");
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string[]>([]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setLog([`Preparing ${files.length} image${files.length > 1 ? "s" : ""}…`]);
    const lines: string[] = [];
    // Upload in small batches to stay well under request-size limits.
    const list = Array.from(files);
    for (let i = 0; i < list.length; i += 4) {
      const batch = await Promise.all(list.slice(i, i + 4).map(prepare));
      const body = new FormData();
      batch.forEach((f) => body.append("files", f));
      body.append("category", category);
      try {
        const res = await fetch("/api/admin/media", { method: "POST", body });
        const data = (await res.json()) as { created?: { key: string }[]; failed?: { name: string; error: string }[]; error?: string };
        data.created?.forEach((c) => lines.push(`✓ ${c.key}`));
        data.failed?.forEach((f) => lines.push(`✗ ${f.name}: ${f.error}`));
        if (data.error) lines.push(`✗ ${data.error}`);
      } catch {
        lines.push("✗ Upload failed — check your connection.");
      }
      setLog([...lines]);
    }
    setBusy(false);
    if (input.current) input.current.value = "";
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1.5 text-xs font-semibold tracking-wide text-ink-2 uppercase">
          Category for new uploads
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${inputClass} min-w-48 normal-case`}>
            <option value="">None</option>
            {["residential", "commercial", "kitchen", "living", "joinery", "team", "other"].map((c) => (
              <option key={c} value={c}>
                {c[0].toUpperCase() + c.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <label className={`inline-flex min-h-10 cursor-pointer items-center rounded-control bg-primary px-5 text-sm font-medium text-ivory hover:bg-deep ${busy ? "pointer-events-none opacity-60" : ""}`}>
          {busy ? "Uploading…" : "Upload images"}
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" onChange={(e) => upload(e.target.files)} />
        </label>
        <p className="text-xs text-ink-2">JPEG, PNG, WebP or AVIF. Large photos are resized to 2400 px and converted to WebP. Location data is removed.</p>
      </div>
      {log.length > 0 && (
        <ul aria-live="polite" className="max-h-40 overflow-auto rounded-card border border-line bg-white p-3 font-mono text-xs">
          {log.map((l, i) => (
            <li key={i} className={l.startsWith("✗") ? "text-[#b42318]" : "text-ink"}>
              {l}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
