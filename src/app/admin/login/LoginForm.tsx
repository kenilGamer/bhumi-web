"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <div>
        <label htmlFor="email" className="text-label text-ink-2">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state.email}
          className="mt-2 block w-full rounded-control border border-line bg-white px-4 py-3 text-ink focus:border-ink focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="password" className="text-label text-ink-2">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-2 block w-full rounded-control border border-line bg-white px-4 py-3 text-ink focus:border-ink focus:outline-none"
        />
      </div>
      <p role="alert" aria-live="assertive" className="min-h-5 text-sm text-[#b42318]">
        {state.error}
      </p>
      <button
        type="submit"
        disabled={pending}
        className="min-h-12 rounded-control bg-primary font-medium text-ivory transition-colors hover:bg-deep disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
