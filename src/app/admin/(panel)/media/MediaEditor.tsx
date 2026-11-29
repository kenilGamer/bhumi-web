"use client";

import Image from "next/image";
import { useActionState } from "react";
import { Checkbox, FormStatus, SelectInput, SubmitButton, TextInput, type ActionState } from "@/components/admin/form";
import { deleteMedia, updateMedia } from "./actions";

export type MediaRow = {
  id: string;
  key: string;
  url: string;
  width: number;
  height: number;
  alt: string;
  caption: string | null;
  category: string | null;
  kind: string;
  focus: string;
  provenance: string;
  watermark: boolean;
  uses: number;
  uploaded: boolean;
};

const CATEGORY_OPTIONS = ["", "residential", "commercial", "kitchen", "living", "joinery", "team", "other"].map((c) => ({
  value: c,
  label: c ? c[0].toUpperCase() + c.slice(1) : "None",
}));

export function MediaEditor({ m }: { m: MediaRow }) {
  const [state, action] = useActionState<ActionState, FormData>(updateMedia, {});
  const [delState, delAction] = useActionState<ActionState, FormData>(deleteMedia, {});
  const e = state.fields ?? {};
  return (
    <details className="group rounded-card border border-line bg-white open:col-span-full open:grid open:gap-6 open:p-4 md:open:grid-cols-[minmax(0,22rem)_1fr]">
      <summary className="cursor-pointer list-none group-open:pointer-events-none [&::-webkit-details-marker]:hidden">
        <span className="relative block aspect-[4/3] overflow-hidden rounded-card bg-background group-open:rounded-card">
          <Image src={m.url} alt={m.alt} fill sizes="(min-width: 1280px) 16vw, 45vw" className="object-cover" style={{ objectPosition: m.focus }} />
          {m.uses > 0 && <span className="absolute top-2 right-2 rounded-full bg-ink/80 px-2 py-0.5 text-[0.625rem] text-white">in use ×{m.uses}</span>}
          {m.provenance !== "verified" && <span className="absolute top-2 left-2 rounded-full bg-[#7a5a00]/90 px-2 py-0.5 text-[0.625rem] text-white">unverified</span>}
        </span>
        <span className="block truncate px-2 py-2 text-xs text-ink group-open:hidden" title={m.alt}>
          {m.alt}
        </span>
      </summary>

      <div className="hidden text-xs text-ink-2 group-open:block md:col-start-1 md:row-start-2">
        <p className="font-mono break-all text-ink">{m.key}</p>
        <p className="mt-1">
          {m.width}×{m.height} · {m.uploaded ? "uploaded" : "library"} · used in {m.uses} place{m.uses === 1 ? "" : "s"}
        </p>
        <a href={m.url} target="_blank" rel="noreferrer" className="mt-1 inline-block underline">
          Open original
        </a>
      </div>

      <form action={action} className="hidden gap-4 group-open:grid sm:grid-cols-2 md:col-start-2 md:row-span-2 md:row-start-1">
        <input type="hidden" name="id" value={m.id} />
        <TextInput name="alt" label="Alt text" defaultValue={m.alt} required className="sm:col-span-2" hint="What a screen-reader user should hear. Describe the space, not “image of”." error={e.alt} />
        <TextInput name="caption" label="Caption" defaultValue={m.caption ?? ""} className="sm:col-span-2" error={e.caption} />
        <SelectInput name="category" label="Category" defaultValue={m.category ?? ""} options={CATEGORY_OPTIONS} />
        <SelectInput
          name="kind"
          label="Type"
          defaultValue={m.kind}
          options={[
            { value: "PHOTO", label: "Site photograph" },
            { value: "RENDER", label: "Design visualisation" },
            { value: "PLACEHOLDER", label: "Placeholder" },
          ]}
        />
        <TextInput name="focus" label="Focus point" defaultValue={m.focus} hint="Where crops centre, e.g. “50% 30%” keeps the top in view." error={e.focus} />
        <SelectInput
          name="provenance"
          label="Ownership"
          defaultValue={m.provenance}
          options={[
            { value: "verified", label: "Our own work (verified)" },
            { value: "unverified", label: "Not yet confirmed" },
          ]}
        />
        <div className="sm:col-span-2">
          <Checkbox name="watermark" label="Has a camera date stamp" defaultChecked={m.watermark} hint="Kept as captured — prefer it for smaller placements." />
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <SubmitButton>Save</SubmitButton>
          <FormStatus state={state} />
        </div>
      </form>

      <form action={delAction} className="hidden items-center gap-3 group-open:flex md:col-start-1 md:row-start-3">
        <input type="hidden" name="id" value={m.id} />
        <SubmitButton variant="danger" pendingLabel="Deleting…">
          Delete image
        </SubmitButton>
        <FormStatus state={delState} />
      </form>
    </details>
  );
}
