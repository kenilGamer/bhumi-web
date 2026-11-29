"use client";

import { useActionState } from "react";
import { Checkbox, FormStatus, SelectInput, SubmitButton, TextInput } from "@/components/admin/form";
import { createUser, resetPassword, updateUser, type UserActionState } from "./actions";

const ROLE_OPTIONS = [
  { value: "STAFF", label: "Staff — leads only" },
  { value: "ADMIN", label: "Admin — leads, content, settings" },
  { value: "OWNER", label: "Owner — everything, incl. users" },
];

function TempPassword({ state }: { state: UserActionState }) {
  if (!state.tempPassword) return null;
  return (
    <div role="status" className="mt-4 rounded-card border border-[#1d6b2f]/30 bg-[#1d6b2f]/5 p-4 text-sm">
      <p className="text-ink">
        Temporary password for <strong>{state.forEmail}</strong> — shown once, share it privately:
      </p>
      <p className="mt-2 font-mono text-lg tracking-wide text-ink select-all">{state.tempPassword}</p>
      <p className="mt-2 text-xs text-ink-2">They will be asked to choose their own password when they first sign in.</p>
    </div>
  );
}

export function CreateUserForm() {
  const [state, action] = useActionState<UserActionState, FormData>(createUser, {});
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
      <TextInput name="name" label="Name" required error={state.fields?.name} />
      <TextInput name="email" label="Email" type="email" required error={state.fields?.email} />
      <SelectInput name="role" label="Role" defaultValue="STAFF" options={ROLE_OPTIONS} />
      <SubmitButton>Add user</SubmitButton>
      <div className="sm:col-span-4">
        <FormStatus state={state} />
        <TempPassword state={state} />
      </div>
    </form>
  );
}

export function EditUserForm({ id, role, active, self }: { id: string; role: string; active: boolean; self: boolean }) {
  const [state, action] = useActionState<UserActionState, FormData>(updateUser, {});
  const [resetState, resetAction] = useActionState<UserActionState, FormData>(resetPassword, {});
  return (
    <div className="flex flex-col gap-3">
      <form action={action} className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="id" value={id} />
        <SelectInput name="role" label="Role" defaultValue={role} options={ROLE_OPTIONS} className="min-w-56" />
        <div className="pb-2.5">
          <Checkbox name="active" label="Active" defaultChecked={active} />
        </div>
        <SubmitButton variant="outline">Save</SubmitButton>
        <FormStatus state={state} />
      </form>
      {!self && (
        <form action={resetAction} className="flex items-center gap-3">
          <input type="hidden" name="id" value={id} />
          <SubmitButton variant="outline" pendingLabel="Resetting…">
            Reset password
          </SubmitButton>
          <FormStatus state={resetState.tempPassword ? {} : resetState} />
        </form>
      )}
      <TempPassword state={resetState} />
    </div>
  );
}
