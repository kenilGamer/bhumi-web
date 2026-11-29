"use client";

import { useActionState } from "react";
import { FormStatus, SubmitButton, TextInput, type ActionState } from "@/components/admin/form";
import { changePassword } from "./actions";

export function PasswordForm() {
  const [state, action] = useActionState<ActionState, FormData>(changePassword, {});
  return (
    <form action={action} className="flex max-w-md flex-col gap-5">
      <TextInput name="current" label="Current password" type="password" autoComplete="current-password" required error={state.fields?.current} />
      <TextInput name="next" label="New password" type="password" autoComplete="new-password" required hint="At least 12 characters. A short sentence works well." error={state.fields?.next} />
      <TextInput name="confirm" label="Repeat new password" type="password" autoComplete="new-password" required error={state.fields?.confirm} />
      <div className="flex items-center gap-4">
        <SubmitButton>Change password</SubmitButton>
        <FormStatus state={state} />
      </div>
    </form>
  );
}
