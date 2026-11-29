"use client";

import { useActionState } from "react";
import { Checkbox, FormStatus, SelectInput, SubmitButton, TextArea, TextInput, type ActionState } from "@/components/admin/form";
import { MediaField, type MediaOption } from "@/components/admin/MediaPicker";
import { deleteTeamMember, deleteTestimonial, saveTeamMember, saveTestimonial } from "./actions";

const STATUS = [
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
  { value: "ARCHIVED", label: "Archived" },
];

export type TestimonialValues = { id?: string; quote: string; name: string; project: string; photoId: string | null; verified: boolean; status: string; sortOrder: number };

export function TestimonialForm({ values, media }: { values: TestimonialValues; media: MediaOption[] }) {
  const [state, action] = useActionState<ActionState, FormData>(saveTestimonial, {});
  const [del, delAction] = useActionState<ActionState, FormData>(deleteTestimonial, {});
  const e = state.fields ?? {};
  return (
    <div className="grid gap-5">
      <form action={action} className="grid gap-5 sm:grid-cols-2">
        {values.id && <input type="hidden" name="id" value={values.id} />}
        <TextArea name="quote" label="Quote" defaultValue={values.quote} required rows={4} className="sm:col-span-2" error={e.quote} />
        <TextInput name="name" label="Client name" defaultValue={values.name} required error={e.name} />
        <TextInput name="project" label="Project" defaultValue={values.project} hint="e.g. 3BHK apartment, Kalawad Road" error={e.project} />
        <MediaField name="photoId" label="Photo (optional)" media={media} defaultValue={values.photoId} />
        <div className="flex flex-col gap-4">
          <SelectInput name="status" label="Status" defaultValue={values.status} options={STATUS} />
          <TextInput name="sortOrder" label="Order" type="number" min={0} defaultValue={values.sortOrder} />
          <Checkbox name="verified" label="Verified with the client" defaultChecked={values.verified} hint="Only verified, published testimonials appear on the website. Confirm the client agreed to be quoted." />
        </div>
        <div className="flex items-center gap-3 sm:col-span-2">
          <SubmitButton>{values.id ? "Save" : "Add testimonial"}</SubmitButton>
          <FormStatus state={state} />
        </div>
      </form>
      {values.id && (
        <form action={delAction} className="flex items-center gap-3 border-t border-line pt-4">
          <input type="hidden" name="id" value={values.id} />
          <SubmitButton variant="danger" pendingLabel="Deleting…">
            Delete
          </SubmitButton>
          <FormStatus state={del} />
        </form>
      )}
    </div>
  );
}

export type TeamValues = { id?: string; name: string; role: string; bio: string; photoId: string | null; status: string; sortOrder: number };

export function TeamForm({ values, media }: { values: TeamValues; media: MediaOption[] }) {
  const [state, action] = useActionState<ActionState, FormData>(saveTeamMember, {});
  const [del, delAction] = useActionState<ActionState, FormData>(deleteTeamMember, {});
  const e = state.fields ?? {};
  return (
    <div className="grid gap-5">
      <form action={action} className="grid gap-5 sm:grid-cols-2">
        {values.id && <input type="hidden" name="id" value={values.id} />}
        <TextInput name="name" label="Name" defaultValue={values.name} required error={e.name} />
        <TextInput name="role" label="Role" defaultValue={values.role} required hint="e.g. Principal Designer" error={e.role} />
        <TextArea name="bio" label="Short bio" defaultValue={values.bio} rows={3} className="sm:col-span-2" error={e.bio} />
        <MediaField name="photoId" label="Portrait" media={media} defaultValue={values.photoId} />
        <div className="flex flex-col gap-4">
          <SelectInput name="status" label="Status" defaultValue={values.status} options={STATUS} />
          <TextInput name="sortOrder" label="Order" type="number" min={0} defaultValue={values.sortOrder} />
        </div>
        <div className="flex items-center gap-3 sm:col-span-2">
          <SubmitButton>{values.id ? "Save" : "Add team member"}</SubmitButton>
          <FormStatus state={state} />
        </div>
      </form>
      {values.id && (
        <form action={delAction} className="flex items-center gap-3 border-t border-line pt-4">
          <input type="hidden" name="id" value={values.id} />
          <SubmitButton variant="danger" pendingLabel="Deleting…">
            Delete
          </SubmitButton>
          <FormStatus state={del} />
        </form>
      )}
    </div>
  );
}
