"use client";

import { useActionState } from "react";
import { Checkbox, FormStatus, SelectInput, SubmitButton, TextArea, TextInput, type ActionState } from "@/components/admin/form";
import { GalleryField, MediaField, type GalleryItem, type MediaOption } from "@/components/admin/MediaPicker";
import { deleteProject, saveProject } from "./actions";

export type ProjectValues = {
  id?: string;
  title: string;
  slug: string;
  status: string;
  categoryId: string;
  featured: boolean;
  isSample: boolean;
  sortOrder: number;
  location: string;
  propertyType: string;
  area: string;
  style: string;
  year: string;
  summary: string;
  coverId: string | null;
  requirements: string;
  concept: string;
  materials: string;
  execution: string;
  result: string;
  services: string[];
  gallery: GalleryItem[];
  seoTitle: string;
  seoDescription: string;
};

function Group({ title, children, cols = 2 }: { title: string; children: React.ReactNode; cols?: 1 | 2 | 3 }) {
  return (
    <fieldset className={`grid gap-5 rounded-card border border-line bg-white p-5 ${cols === 3 ? "sm:grid-cols-3" : cols === 2 ? "sm:grid-cols-2" : ""}`}>
      <legend className="text-label px-1 text-ink-2">{title}</legend>
      {children}
    </fieldset>
  );
}

export function ProjectForm({
  values,
  categories,
  services,
  media,
}: {
  values: ProjectValues;
  categories: { value: string; label: string }[];
  services: { slug: string; title: string }[];
  media: MediaOption[];
}) {
  const [state, action] = useActionState<ActionState, FormData>(saveProject, {});
  const [delState, delAction] = useActionState<ActionState, FormData>(deleteProject, {});
  const e = state.fields ?? {};
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
      <form id="project-form" action={action} className="contents">
        <div className="flex min-w-0 flex-col gap-6 xl:row-span-2">
        {values.id && <input type="hidden" name="id" value={values.id} />}
        <Group title="Basics">
          <TextInput name="title" label="Project name" defaultValue={values.title} required error={e.title} />
          <TextInput name="slug" label="URL slug" defaultValue={values.slug} hint="Leave empty to generate from the name." error={e.slug} />
          <SelectInput name="categoryId" label="Category" defaultValue={values.categoryId} options={categories} error={e.categoryId} />
          <TextInput name="location" label="Location" defaultValue={values.location} required error={e.location} />
          <TextInput name="propertyType" label="Property type" defaultValue={values.propertyType} required error={e.propertyType} />
          <TextInput name="area" label="Area" defaultValue={values.area} required hint="e.g. 2,400 sq ft" error={e.area} />
          <TextInput name="style" label="Design style" defaultValue={values.style} required error={e.style} />
          <TextInput name="year" label="Year" defaultValue={values.year} required error={e.year} />
          <TextArea name="summary" label="Summary" defaultValue={values.summary} required rows={3} className="sm:col-span-2" hint="Shown on cards and at the top of the case study." error={e.summary} />
        </Group>

        <Group title="Case study" cols={1}>
          <TextArea name="requirements" label="Client requirements" defaultValue={values.requirements} rows={4} hint="One per line." error={e.requirements} />
          <TextArea name="concept" label="Design concept" defaultValue={values.concept} required rows={4} error={e.concept} />
          <TextArea name="materials" label="Material selection" defaultValue={values.materials} rows={4} hint="One per line: Material | Where it's used" error={e.materials} />
          <TextArea name="execution" label="Execution details" defaultValue={values.execution} required rows={3} error={e.execution} />
          <TextArea name="result" label="Final result" defaultValue={values.result} required rows={3} error={e.result} />
          <fieldset>
            <legend className="mb-2 text-xs font-semibold tracking-wide text-ink-2 uppercase">Services involved</legend>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {services.map((s) => (
                <Checkbox key={s.slug} name="services" label={s.title} defaultChecked={values.services.includes(s.slug)} />
              ))}
            </div>
          </fieldset>
        </Group>

        <Group title="Images" cols={1}>
          <MediaField name="coverId" label="Cover image" media={media} defaultValue={values.coverId} hint="Used on cards and as the case-study hero." />
          {e.coverId && <p className="-mt-3 text-xs text-[#b42318]">{e.coverId}</p>}
          <GalleryField name="gallery" label="Space-by-space gallery" media={media} defaultValue={values.gallery} withMeta />
          {e.gallery && <p className="text-xs text-[#b42318]">{e.gallery}</p>}
        </Group>

        <Group title="Search (optional)">
          <TextInput name="seoTitle" label="SEO title" defaultValue={values.seoTitle} error={e.seoTitle} />
          <TextInput name="seoDescription" label="SEO description" defaultValue={values.seoDescription} error={e.seoDescription} />
        </Group>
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
          <TextInput name="sortOrder" label="Order" type="number" min={0} defaultValue={values.sortOrder} hint="Lower numbers appear first." />
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" name="featured" defaultChecked={values.featured} className="mt-0.5 size-4 accent-[#2c2e33]" />
            <span>
              Featured
              <span className="block text-xs text-ink-2">Shown first on the homepage.</span>
            </span>
          </label>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" name="isSample" defaultChecked={values.isSample} className="mt-0.5 size-4 accent-[#2c2e33]" />
            <span>
              Sample / placeholder
              <span className="block text-xs text-ink-2">Shows a “Sample” badge and keeps the page out of search. Untick once details are real.</span>
            </span>
          </label>
          <SubmitButton className="w-full">{values.id ? "Save project" : "Create project"}</SubmitButton>
          <FormStatus state={state} />
          {values.id && values.slug && (
            <a href={`/projects/${values.slug}`} target="_blank" rel="noreferrer" className="text-center text-sm underline">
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
            <p className="text-sm text-ink">Delete this project permanently. Images stay in the media library.</p>
            <input name="confirm" placeholder="Type “delete”" aria-label="Type delete to confirm" className="rounded-control border border-line px-3 py-2 text-sm" />
            <SubmitButton variant="danger" pendingLabel="Deleting…">
              Delete project
            </SubmitButton>
            <FormStatus state={delState} />
          </form>
        )}
      </div>
    </div>
  );
}
