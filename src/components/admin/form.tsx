"use client";

import { useId } from "react";
import { useFormStatus } from "react-dom";
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** Admin form controls (client). Errors come back from Server Actions. */

export type ActionState = {
  ok?: boolean;
  message?: string;
  error?: string;
  fields?: Record<string, string | undefined>;
};

export const inputClass =
  "block w-full rounded-control border border-line bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink-2/50 focus:border-ink focus:outline-none aria-[invalid=true]:border-[#b42318]";

export function Field({
  id,
  label,
  name,
  hint,
  error,
  children,
  className,
}: {
  id: string;
  label: string;
  name: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  void name;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold tracking-wide text-ink-2 uppercase">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs text-[#b42318]">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-ink-2">{hint}</p>
      )}
    </div>
  );
}

type Common = { name: string; label: string; hint?: ReactNode; error?: string; className?: string };

export function TextInput({ name, label, hint, error, className, ...rest }: Common & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Field id={id} label={label} name={name} hint={hint} error={error} className={className}>
      <input
        id={id}
        name={name}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={inputClass}
        {...rest}
      />
    </Field>
  );
}

export function TextArea({ name, label, hint, error, className, ...rest }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Field id={id} label={label} name={name} hint={hint} error={error} className={className}>
      <textarea
        id={id}
        name={name}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(inputClass, "min-h-24 resize-y leading-relaxed")}
        {...rest}
      />
    </Field>
  );
}

export function SelectInput({
  name,
  label,
  hint,
  error,
  className,
  options,
  ...rest
}: Common & SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string }[] }) {
  const id = useId();
  return (
    <Field id={id} label={label} name={name} hint={hint} error={error} className={className}>
      <select id={id} name={name} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} className={inputClass} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Checkbox({ name, label, hint, defaultChecked }: { name: string; label: ReactNode; hint?: ReactNode; defaultChecked?: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 size-4 accent-[#2c2e33]" />
      <span className="text-sm">
        <span className="text-ink">{label}</span>
        {hint && <span className="block text-xs text-ink-2">{hint}</span>}
      </span>
    </label>
  );
}

export function SubmitButton({ children, pendingLabel = "Saving…", variant = "primary", className }: { children: ReactNode; pendingLabel?: string; variant?: "primary" | "danger" | "outline"; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        "inline-flex min-h-10 items-center justify-center rounded-control px-5 text-sm font-medium transition-colors disabled:opacity-60",
        variant === "primary" && "bg-primary text-ivory hover:bg-deep",
        variant === "danger" && "border border-[#b42318]/40 bg-white text-[#b42318] hover:bg-[#b42318] hover:text-white",
        variant === "outline" && "border border-line bg-white text-ink hover:border-ink",
        className,
      )}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}

export function FormStatus({ state }: { state: ActionState }) {
  if (!state.error && !state.message) return null;
  return (
    <p role={state.error ? "alert" : "status"} className={cn("text-sm", state.error ? "text-[#b42318]" : "text-[#1d6b2f]")}>
      {state.error ?? state.message}
    </p>
  );
}
