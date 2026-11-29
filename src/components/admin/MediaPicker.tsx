"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { inputClass } from "./form";
import { cn } from "@/lib/cn";

export type MediaOption = { id: string; url: string; alt: string; key: string; category: string | null };

/** Modal grid for choosing one or several images from the library. */
function PickerDialog({
  open,
  onClose,
  media,
  multiple,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  media: MediaOption[];
  multiple?: boolean;
  onPick: (ids: string[]) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const list = useMemo(() => {
    const term = q.toLowerCase();
    return media.filter((m) => (!category || m.category === category) && (!term || m.alt.toLowerCase().includes(term) || m.key.includes(term)));
  }, [media, q, category]);

  const toggle = (id: string) => {
    if (!multiple) {
      onPick([id]);
      onClose();
      return;
    }
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  return (
    <dialog
      ref={ref}
      onClose={() => {
        setSelected([]);
        onClose();
      }}
      className="m-auto h-[min(90svh,52rem)] w-[min(96vw,72rem)] rounded-card bg-white p-0 backdrop:bg-deep/70"
      aria-label="Choose from media library"
    >
      <div className="flex h-full flex-col">
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <p className="font-medium">Media library</p>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search images" className={`${inputClass} max-w-xs`} />
          <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category" className={`${inputClass} max-w-48`}>
            <option value="">All categories</option>
            {["residential", "commercial", "kitchen", "living", "joinery", "team", "other"].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button type="button" onClick={onClose} className="ml-auto rounded-control border border-line px-3 py-2 text-sm">
            Close
          </button>
        </div>
        <ul className="grid flex-1 grid-cols-2 content-start gap-3 overflow-y-auto p-4 sm:grid-cols-4 lg:grid-cols-6">
          {list.map((m) => {
            const on = selected.includes(m.id);
            return (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => toggle(m.id)}
                  aria-pressed={multiple ? on : undefined}
                  className={cn("group block w-full rounded-card text-left ring-offset-2", on && "ring-2 ring-ink")}
                >
                  <span className="relative block aspect-[4/3] overflow-hidden rounded-card bg-background">
                    <Image src={m.url} alt="" fill sizes="16vw" className="object-cover transition-transform group-hover:scale-105" />
                    {on && <span className="absolute top-1.5 right-1.5 rounded-full bg-ink px-1.5 text-xs text-white">{selected.indexOf(m.id) + 1}</span>}
                  </span>
                  <span className="mt-1 block truncate text-xs text-ink-2">{m.alt}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {multiple && (
          <div className="flex items-center justify-between gap-3 border-t border-line p-4">
            <span className="text-sm text-ink-2">{selected.length} selected</span>
            <button
              type="button"
              disabled={!selected.length}
              onClick={() => {
                onPick(selected);
                onClose();
              }}
              className="min-h-10 rounded-control bg-primary px-5 text-sm font-medium text-ivory disabled:opacity-50"
            >
              Add {selected.length || ""} image{selected.length === 1 ? "" : "s"}
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}

/** Single image field — stores the media id in a hidden input. */
export function MediaField({ name, label, media, defaultValue, hint }: { name: string; label: string; media: MediaOption[]; defaultValue?: string | null; hint?: string }) {
  const [value, setValue] = useState<string | null>(defaultValue ?? null);
  const [open, setOpen] = useState(false);
  const current = media.find((m) => m.id === value);
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold tracking-wide text-ink-2 uppercase">{label}</p>
      <input type="hidden" name={name} value={value ?? ""} />
      <div className="flex items-start gap-4">
        <span className="relative block aspect-[4/3] w-40 shrink-0 overflow-hidden rounded-card border border-line bg-background">
          {current ? <Image src={current.url} alt={current.alt} fill sizes="160px" className="object-cover" /> : <span className="absolute inset-0 grid place-items-center text-xs text-ink-2">No image</span>}
        </span>
        <div className="flex flex-col gap-2">
          <button type="button" onClick={() => setOpen(true)} className="rounded-control border border-line bg-white px-3 py-2 text-sm hover:border-ink">
            {current ? "Change image" : "Choose image"}
          </button>
          {current && (
            <button type="button" onClick={() => setValue(null)} className="text-left text-xs text-ink-2 underline">
              Remove
            </button>
          )}
          {hint && <p className="max-w-60 text-xs text-ink-2">{hint}</p>}
        </div>
      </div>
      <PickerDialog open={open} onClose={() => setOpen(false)} media={media} onPick={([id]) => setValue(id)} />
    </div>
  );
}

export type GalleryItem = { mediaId: string; space?: string; caption?: string };

/** Ordered gallery with optional per-image "space" + caption. JSON in a hidden input. */
export function GalleryField({ name, label, media, defaultValue, withMeta }: { name: string; label: string; media: MediaOption[]; defaultValue: GalleryItem[]; withMeta?: boolean }) {
  const [items, setItems] = useState<GalleryItem[]>(defaultValue);
  const [open, setOpen] = useState(false);
  const byId = useMemo(() => new Map(media.map((m) => [m.id, m])), [media]);
  const move = (i: number, d: number) =>
    setItems((list) => {
      const next = [...list];
      const j = i + d;
      if (j < 0 || j >= next.length) return list;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  const patch = (i: number, p: Partial<GalleryItem>) => setItems((list) => list.map((it, k) => (k === i ? { ...it, ...p } : it)));

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs font-semibold tracking-wide text-ink-2 uppercase">{label}</p>
        <button type="button" onClick={() => setOpen(true)} className="rounded-control border border-line bg-white px-3 py-1.5 text-sm hover:border-ink">
          Add images
        </button>
      </div>
      <input type="hidden" name={name} value={JSON.stringify(items)} />
      {items.length === 0 ? (
        <p className="rounded-card border border-dashed border-line p-6 text-center text-sm text-ink-2">No images yet.</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {items.map((it, i) => {
            const m = byId.get(it.mediaId);
            return (
              <li key={`${it.mediaId}-${i}`} className="flex items-start gap-3 rounded-card border border-line bg-white p-2">
                <span className="relative block aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-card bg-background">
                  {m && <Image src={m.url} alt={m.alt} fill sizes="112px" className="object-cover" />}
                </span>
                {withMeta ? (
                  <div className="grid flex-1 gap-2 sm:grid-cols-2">
                    <input value={it.space ?? ""} onChange={(e) => patch(i, { space: e.target.value })} placeholder="Space, e.g. Master bedroom" aria-label={`Space for image ${i + 1}`} className={inputClass} />
                    <input value={it.caption ?? ""} onChange={(e) => patch(i, { caption: e.target.value })} placeholder="Caption (optional)" aria-label={`Caption for image ${i + 1}`} className={inputClass} />
                  </div>
                ) : (
                  <p className="flex-1 truncate pt-2 text-sm text-ink-2">{m?.alt ?? "Missing image"}</p>
                )}
                <div className="flex shrink-0 gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="size-8 rounded-control border border-line disabled:opacity-30">
                    ↑
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down" className="size-8 rounded-control border border-line disabled:opacity-30">
                    ↓
                  </button>
                  <button type="button" onClick={() => setItems((l) => l.filter((_, k) => k !== i))} aria-label="Remove" className="size-8 rounded-control border border-line text-[#b42318]">
                    ×
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <PickerDialog open={open} onClose={() => setOpen(false)} media={media} multiple onPick={(ids) => setItems((l) => [...l, ...ids.map((id) => ({ mediaId: id, space: "", caption: "" }))])} />
    </div>
  );
}
