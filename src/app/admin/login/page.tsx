import type { Metadata } from "next";
import { Logo } from "@/components/brand/Logo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-deep p-12 text-on-dark lg:flex">
        <Logo className="text-white" />
        <p className="max-w-sm font-serif text-4xl leading-tight italic text-white">Studio admin</p>
        <p className="text-micro text-on-dark-2 uppercase">Enquiries · Projects · Services · Media · Settings</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Logo className="text-ink lg:hidden" />
          <h1 className="mt-10 text-3xl tracking-[-0.02em] lg:mt-0">Sign in</h1>
          <p className="mt-2 text-sm text-ink-2">Use the account the studio owner created for you.</p>
          <div className="mt-10">
            <LoginForm />
          </div>
        </div>
      </div>
    </main>
  );
}
