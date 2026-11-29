"use client";

import { useActionState } from "react";
import { Checkbox, FormStatus, SelectInput, SubmitButton, TextArea, TextInput, type ActionState } from "@/components/admin/form";
import { GalleryField, MediaField, type GalleryItem, type MediaOption } from "@/components/admin/MediaPicker";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { SERVICE_ICONS, type ServiceIcon as Icon } from "@/lib/data/types";
import { deleteService, saveService } from "./actions";

export type ServiceValues = {
  id?: string;
  title: string;
  slug: string;
  icon: string;
  status: string;
  short: string;
  intro: string;
  imageId: string | null;
  includes: string;
  idealFor: string;
  deliverables: string;
  relatedCategories: string[];
  gallery: GalleryItem[];
  seoTitle: string;
  seoDescription: string;
};

export function ServiceForm({ values, categories, media }: { values: ServiceValues; categories: string[]; media: MediaOption[] }) {
  const [state, action] = useActionState<ActionState, FormData>(saveService, {});
  const [delState, delAction] = useActionState<ActionState, FormData>(deleteService, {});
  const e = state.fields ?? {};
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
      <form id="service-form" action={action} className="contents">
        <div className="flex min-w-0 flex-col gap-6 xl:row-span-2">
        {values.id && <input type="hidden" name="id" value={values.id} />}
        <fieldset className="grid gap-5 rounded-card border border-line bg-white p-5 sm:grid-cols-2">
          <legend className="text-label px-1 text-ink-2">Basics</legend>
          <TextInput name="title" label="Service name" defaultValue={values.title} required error={e.title} />
          <TextInput name="slug" label="URL slug" defaultValue={values.slug} hint="Leave empty to generate from the name." error={e.slug} />
          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-xs font-semibold tracking-wide text-ink-2 uppercase">Icon</legend>
            <div className="flex flex-wrap gap-2">
              {SERVICE_ICONS.map((icon) => (
                <label key={icon} className="flex cursor-pointer flex-col items-center gap-1 rounded-card border border-line p-3 text-xs has-[:checked]:border-ink has-[:checked]:bg-background">
                  <input type="radio" name="icon" value={icon} defaultChecked={values.icon === icon} className="sr-only" />
                  <ServiceIcon kind={icon as Icon} className="size-8" />
                  {icon}
                </label>
              ))}
            </div>
          </fieldset>
          <TextArea name="short" label="Short description" defaultValue={values.short} required rows={2} className="sm:col-span-2" hint="One sentence for lists and cards." error={e.short} />
          <TextArea name="intro" label="Introduction" defaultValue={values.intro} required rows={4} className="sm:col-span-2" error={e.intro} />
        </fieldset>
        <fieldset className="grid gap-5 rounded-card border border-line bg-white p-5">
          <legend className="text-label px-1 text-ink-2">Details</legend>
          <TextArea name="includes" label="What's included" defaultValue={values.includes} rows={5} hint="One per line: Title | Explanation" error={e.includes} />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextArea name="idealFor" label="Ideal for" defaultValue={values.idealFor} rows={4} hint="One per line." error={e.idealFor} />
            <TextArea name="deliverables" label="You receive" defaultValue={values.deliverables} rows={4} hint="One per line." error={e.deliverables} />
          </div>
          <fieldset>
            <legend className="mb-2 text-xs font-semibold tracking-wide text-ink-2 uppercase">Show related projects from</legend>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {categories.map((c) => (
                <Checkbox key={c} name="relatedCategories" label={c} defaultChecked={values.relatedCategories.includes(c)} />
              ))}
            </div>
          </fieldset>
        </fieldset>
        <fieldset className="grid gap-5 rounded-card border border-line bg-white p-5">
          <legend className="text-label px-1 text-ink-2">Images</legend>
          <MediaField name="imageId" label="Main image" media={media} defaultValue={values.imageId} />
          {e.imageId && <p className="-mt-3 text-xs text-[#b42318]">{e.imageId}</p>}
          <GalleryField name="gallery" label="Gallery" media={media} defaultValue={values.gallery} />
        </fieldset>
        <fieldset className="grid gap-5 rounded-card border border-line bg-white p-5 sm:grid-cols-2">
          <legend className="text-label px-1 text-ink-2">Search (optional)</legend>
          <TextInput name="seoTitle" label="SEO title" defaultValue={values.seoTitle} error={e.seoTitle} />
          <TextInput name="seoDescription" label="SEO description" defaultValue={values.seoDescription} error={e.seoDescription} />
        </fieldset>
        </div>
      <aside className="flex flex-col gap-6 xl:sticky xl:top-6 xl:self-start">
        <div className="flex flex-col gap-5 rounded-card border border-line bg-white p-5">
          <SelectInput
           
            name="status"
            label="Status"
            defaultValue={values.status}
            options={[
              { value: "DRAFT", label: "Draft — not on the website" },
              { value: "PUBLISHED", label: "Published" },
              { value: "ARCHIVED", label: "Archived" },
            ]}
          />
          <SubmitButton className="w-full">{values.id ? "Save service" : "Create service"}</SubmitButton>
          <FormStatus state={state} />
          {values.id && values.slug && (
            <a href={`/services/${values.slug}`} target="_blank" rel="noreferrer" className="text-center text-sm underline">
              View on website ↗
            </a>
          )}
        </div>
      </aside>
      </form>
      <div className="flex flex-col gap-6 xl:col-start-2 xl:self-start">
        {values.id && (
          <form action={delAction} className="flex flex-col gap-3 rounded-card border border-[#b42318]/30 bg-white p-5">
            <input type="hidden" name="id" value={values.id} />
            <p className="text-sm">Delete this service permanently.</p>
            <input name="confirm" placeholder="Type “delete”" aria-label="Type delete to confirm" className="rounded-control border border-line px-3 py-2 text-sm" />
            <SubmitButton variant="danger" pendingLabel="Deleting…">
              Delete service
            </SubmitButton>
            <FormStatus state={delState} />
          </form>
        )}
      </div>
    </div>
  );
}
