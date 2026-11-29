"use client";

import { useActionState, useRef } from "react";
import { FormStatus, inputClass, SubmitButton, type ActionState } from "@/components/admin/form";
import { addLeadNote, assignLead, updateLeadStatus } from "../actions";

const STATUSES = [
  ["NEW", "New"],
  ["CONTACTED", "Contacted"],
  ["SITE_VISIT", "Site visit"],
  ["QUOTATION", "Quotation"],
  ["WON", "Won"],
  ["LOST", "Lost"],
] as const;

export function StatusForm({ id, status }: { id: string; status: string }) {
  const [state, action] = useActionState<ActionState, FormData>(updateLeadStatus, {});
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={id} />
      <label htmlFor="lead-status" className="text-xs font-semibold tracking-wide text-ink-2 uppercase">
        Status
      </label>
      <select id="lead-status" name="status" defaultValue={status} className={inputClass}>
        {STATUSES.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      <textarea name="note" rows={2} placeholder="Optional note about this change" aria-label="Note for status change" className={`${inputClass} resize-y`} />
      <div className="flex items-center gap-3">
        <SubmitButton>Update status</SubmitButton>
        <FormStatus state={state} />
      </div>
    </form>
  );
}

export function AssignForm({ id, assignedToId, users, canAssign }: { id: string; assignedToId: string | null; users: { id: string; name: string }[]; canAssign: boolean }) {
  const [state, action] = useActionState<ActionState, FormData>(assignLead, {});
  if (!canAssign) {
    return <p className="text-sm text-ink">{users.find((u) => u.id === assignedToId)?.name ?? "Unassigned"}</p>;
  }
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={id} />
      <label htmlFor="lead-assign" className="text-xs font-semibold tracking-wide text-ink-2 uppercase">
        Assigned to
      </label>
      <select id="lead-assign" name="userId" defaultValue={assignedToId ?? ""} className={inputClass}>
        <option value="">Unassigned</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name}
          </option>
        ))}
      </select>
      <div className="flex items-center gap-3">
        <SubmitButton variant="outline">Save</SubmitButton>
        <FormStatus state={state} />
      </div>
    </form>
  );
}

export function NoteForm({ id }: { id: string }) {
  const ref = useRef<HTMLFormElement>(null);
  const [state, action] = useActionState<ActionState, FormData>(async (prev, form) => {
    const res = await addLeadNote(prev, form);
    if (res.ok) ref.current?.reset();
    return res;
  }, {});
  return (
    <form ref={ref} action={action} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={id} />
      <label htmlFor="lead-note" className="sr-only">
        Follow-up note
      </label>
      <textarea
        id="lead-note"
        name="note"
        rows={3}
        required
        placeholder="Add a follow-up note — call summary, site visit date, quote sent…"
        aria-invalid={!!state.fields?.note}
        className={`${inputClass} resize-y`}
      />
      <div className="flex items-center gap-3">
        <SubmitButton>Add note</SubmitButton>
        <FormStatus state={state} />
      </div>
    </form>
  );
}
