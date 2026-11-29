"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowUpRightIcon } from "@/components/ui/Button";
import { useSite } from "@/components/site/SiteContext";
import {
  BUDGET_RANGES,
  CONSENT_TEXT,
  enquirySchema,
  fieldErrors,
  PROJECT_TYPES,
  PROPERTY_TYPES,
  START_WINDOWS,
  type EnquiryInput,
  type FieldErrors,
} from "@/lib/enquiry/schema";
import { cn } from "@/lib/cn";
import { readAttribution } from "./attribution";

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "error"; message: string }
  | { kind: "done"; reference: string | null; name: string; confirmationEmail: boolean };

const empty = {
  fullName: "",
  phone: "",
  email: "",
  projectType: "",
  propertyType: "",
  location: "",
  areaSqft: "",
  budgetRange: "",
  startWindow: "",
  description: "",
  consent: false,
  website: "",
};
type Values = typeof empty;

const inputBase =
  "block w-full border-0 border-b border-line bg-transparent px-0 py-3 text-[1.0625rem] text-ink placeholder:text-ink-2/50 transition-colors focus:border-ink focus:ring-0 focus:outline-none aria-[invalid=true]:border-[#b42318]";

function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
  className,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="text-label flex items-baseline justify-between gap-4 text-ink-2">
        <span>{label}</span>
        {optional && <span className="font-mono text-[0.6875rem] tracking-normal text-ink-2 normal-case">optional</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink-2">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-[#b42318]">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Project enquiry form. Validates in the browser with the same schema the
 * server uses, posts JSON to /api/enquiries, and shows the enquiry reference
 * with a WhatsApp follow-up on success.
 */
export function EnquiryForm() {
  const site = useSite();
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const startedAt = useRef<number>(0);
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (status.kind === "done") resultRef.current?.focus();
  }, [status.kind]);

  const set = <K extends keyof Values>(k: K, v: Values[K]) => {
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k as keyof FieldErrors]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const describedBy = (name: keyof FieldErrors, hint?: boolean) =>
    errors[name] ? `${id(name)}-error` : hint ? `${id(name)}-hint` : undefined;

  const focusFirstError = (errs: FieldErrors) => {
    const order: (keyof FieldErrors)[] = ["fullName", "phone", "email", "projectType", "propertyType", "location", "areaSqft", "budgetRange", "startWindow", "description", "consent"];
    const first = order.find((k) => errs[k]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status.kind === "submitting") return;
    const payload: EnquiryInput = {
      ...values,
      projectType: values.projectType as EnquiryInput["projectType"],
      propertyType: values.propertyType as EnquiryInput["propertyType"],
      budgetRange: values.budgetRange as EnquiryInput["budgetRange"],
      startWindow: values.startWindow as EnquiryInput["startWindow"],
      consent: values.consent as true,
      elapsedMs: startedAt.current ? Date.now() - startedAt.current : undefined,
      attribution: readAttribution(),
    };
    const check = enquirySchema.safeParse(payload);
    if (!check.success) {
      const errs = fieldErrors(check.error);
      setErrors(errs);
      setStatus({ kind: "error", message: "Please check the highlighted fields." });
      focusFirstError(errs);
      return;
    }

    setStatus({ kind: "submitting" });
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        reference?: string | null;
        confirmationEmail?: boolean;
        error?: string;
        fields?: FieldErrors;
      };
      if (res.ok && data.ok) {
        setStatus({
          kind: "done",
          reference: data.reference ?? null,
          name: values.fullName.trim().split(/\s+/)[0],
          confirmationEmail: Boolean(data.confirmationEmail),
        });
        return;
      }
      if (data.fields) {
        setErrors(data.fields);
        focusFirstError(data.fields);
      }
      setStatus({ kind: "error", message: data.error ?? "Something went wrong. Please try again." });
    } catch {
      setStatus({
        kind: "error",
        message: `We couldn't reach the server. Please check your connection, or call ${site.contact.phonePrimary.display}.`,
      });
    }
  }

  if (status.kind === "done") {
    const waText = encodeURIComponent(
      status.reference
        ? `Hello ${site.shortName}, I've just sent an enquiry on your website (ref ${status.reference}).`
        : `Hello ${site.shortName}, I've just sent an enquiry on your website.`,
    );
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="focus:outline-none">
        <p className="text-label text-ink-2">Enquiry received</p>
        <h3 className="mt-5 text-[clamp(2rem,1.5rem+2vw,3.25rem)] leading-[1.05] tracking-[-0.03em] text-ink">
          Thank you, <em className="font-serif">{status.name}.</em>
        </h3>
        {status.reference && (
          <div className="mt-8 inline-flex flex-col rounded-card border border-line px-5 py-4">
            <span className="text-micro text-ink-2 uppercase">Your reference</span>
            <span className="mt-1 font-mono text-2xl tracking-wide text-ink">{status.reference}</span>
          </div>
        )}
        <ol className="mt-8 flex flex-col gap-3 text-ink-2">
          <li>01 — The studio reviews your project details.</li>
          <li>02 — We call or WhatsApp you to discuss it and arrange a first meeting.</li>
          {status.confirmationEmail ? (
            <li>03 — A confirmation is on its way to {values.email}.</li>
          ) : (
            status.reference && <li>03 — Keep your reference handy if you call or message us.</li>
          )}
        </ol>
        <div className="mt-10 flex flex-wrap gap-3">
          <a
            href={`${site.contact.whatsapp.href}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group/btn inline-flex min-h-12 items-center gap-3 rounded-card bg-primary px-6 font-medium text-ivory hover:bg-deep"
          >
            Continue on WhatsApp <ArrowUpRightIcon />
          </a>
          <Link href="/projects" className="inline-flex min-h-12 items-center rounded-card border border-primary px-6 font-medium">
            Browse projects
          </Link>
        </div>
      </div>
    );
  }

  const submitting = status.kind === "submitting";

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate aria-describedby={`${uid}-status`} className="flex flex-col gap-12">
      {/* About you */}
      <fieldset className="grid gap-8 sm:grid-cols-2">
        <legend className="mb-8 font-serif text-2xl text-ink italic">About you</legend>
        <Field id={id("fullName")} label="Full name" error={errors.fullName} className="sm:col-span-2">
          <input
            id={id("fullName")}
            name="fullName"
            autoComplete="name"
            required
            value={values.fullName}
            onChange={(e) => set("fullName", e.target.value)}
            aria-invalid={!!errors.fullName}
            aria-describedby={describedBy("fullName")}
            className={inputBase}
          />
        </Field>
        <Field id={id("phone")} label="Phone number" hint="We'll call or WhatsApp you on this number." error={errors.phone}>
          <input
            id={id("phone")}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            placeholder="96245 38770"
            value={values.phone}
            onChange={(e) => set("phone", e.target.value)}
            aria-invalid={!!errors.phone}
            aria-describedby={describedBy("phone", true)}
            className={inputBase}
          />
        </Field>
        <Field id={id("email")} label="Email" optional error={errors.email}>
          <input
            id={id("email")}
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={describedBy("email")}
            className={inputBase}
          />
        </Field>
      </fieldset>

      {/* Project */}
      <fieldset className="grid gap-8 sm:grid-cols-2">
        <legend className="mb-8 font-serif text-2xl text-ink italic">Your project</legend>

        <div className="sm:col-span-2" role="radiogroup" aria-labelledby={id("projectType-label")} aria-describedby={describedBy("projectType")}>
          <p id={id("projectType-label")} className="text-label text-ink-2">
            Project type
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {PROJECT_TYPES.map((t) => {
              const checked = values.projectType === t.value;
              return (
                <label
                  key={t.value}
                  className={cn(
                    "relative inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink",
                    checked ? "border-ink bg-ink text-ivory" : "border-line text-ink hover:border-ink",
                    errors.projectType && !checked && "border-[#b42318]/60",
                  )}
                >
                  <input
                    type="radio"
                    name="projectType"
                    value={t.value}
                    checked={checked}
                    onChange={() => set("projectType", t.value)}
                    className="sr-only"
                  />
                  {t.label}
                </label>
              );
            })}
          </div>
          {errors.projectType && (
            <p id={`${id("projectType")}-error`} className="mt-1.5 text-sm text-[#b42318]">
              {errors.projectType}
            </p>
          )}
        </div>

        <Field id={id("propertyType")} label="Property type" error={errors.propertyType}>
          <select
            id={id("propertyType")}
            name="propertyType"
            required
            value={values.propertyType}
            onChange={(e) => set("propertyType", e.target.value)}
            aria-invalid={!!errors.propertyType}
            aria-describedby={describedBy("propertyType")}
            className={cn(inputBase, !values.propertyType && "text-ink-2")}
          >
            <option value="" disabled>
              Select…
            </option>
            {PROPERTY_TYPES.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id={id("location")} label="Project location" error={errors.location}>
          <input
            id={id("location")}
            name="location"
            autoComplete="address-level2"
            required
            placeholder="e.g. Kalawad Road, Rajkot"
            value={values.location}
            onChange={(e) => set("location", e.target.value)}
            aria-invalid={!!errors.location}
            aria-describedby={describedBy("location")}
            className={inputBase}
          />
        </Field>
        <Field id={id("areaSqft")} label="Approximate area (sq ft)" optional error={errors.areaSqft}>
          <input
            id={id("areaSqft")}
            name="areaSqft"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="e.g. 1800"
            value={values.areaSqft}
            onChange={(e) => set("areaSqft", e.target.value.replace(/[^\d]/g, ""))}
            aria-invalid={!!errors.areaSqft}
            aria-describedby={describedBy("areaSqft")}
            className={inputBase}
          />
        </Field>
        <Field id={id("budgetRange")} label="Budget range" error={errors.budgetRange}>
          <select
            id={id("budgetRange")}
            name="budgetRange"
            required
            value={values.budgetRange}
            onChange={(e) => set("budgetRange", e.target.value)}
            aria-invalid={!!errors.budgetRange}
            aria-describedby={describedBy("budgetRange")}
            className={cn(inputBase, !values.budgetRange && "text-ink-2")}
          >
            <option value="" disabled>
              Select…
            </option>
            {BUDGET_RANGES.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id={id("startWindow")} label="Expected start" error={errors.startWindow} className="sm:col-span-2">
          <select
            id={id("startWindow")}
            name="startWindow"
            required
            value={values.startWindow}
            onChange={(e) => set("startWindow", e.target.value)}
            aria-invalid={!!errors.startWindow}
            aria-describedby={describedBy("startWindow")}
            className={cn(inputBase, !values.startWindow && "text-ink-2")}
          >
            <option value="" disabled>
              Select…
            </option>
            {START_WINDOWS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
      </fieldset>

      {/* Description */}
      <fieldset>
        <legend className="mb-8 font-serif text-2xl text-ink italic">Tell us more</legend>
        <Field id={id("description")} label="Project description" hint="Rooms involved, style you like, anything that matters to you." error={errors.description}>
          <textarea
            id={id("description")}
            name="description"
            required
            rows={5}
            maxLength={2000}
            value={values.description}
            onChange={(e) => set("description", e.target.value)}
            aria-invalid={!!errors.description}
            aria-describedby={describedBy("description", true)}
            className={cn(inputBase, "resize-y")}
          />
        </Field>
      </fieldset>

      {/* Honeypot — hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={id("website")}>Website</label>
        <input id={id("website")} name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => set("website", e.target.value)} />
      </div>

      {/* Consent */}
      <div>
        <label className="flex cursor-pointer items-start gap-4">
          <input
            type="checkbox"
            name="consent"
            checked={values.consent}
            onChange={(e) => set("consent", e.target.checked)}
            aria-invalid={!!errors.consent}
            aria-describedby={describedBy("consent")}
            className="mt-1 size-5 shrink-0 accent-[#2c2e33]"
          />
          <span className="text-sm leading-relaxed text-ink-2">
            {CONSENT_TEXT}{" "}
            <Link href="/privacy-policy" className="text-ink underline underline-offset-4">
              Privacy Policy
            </Link>
          </span>
        </label>
        {errors.consent && (
          <p id={`${id("consent")}-error`} className="mt-1.5 text-sm text-[#b42318]">
            {errors.consent}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-6 border-t border-line pt-8">
        <button
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
          className="group/btn inline-flex min-h-14 items-center gap-3 rounded-card bg-primary px-8 font-medium text-ivory transition-colors hover:bg-deep disabled:opacity-60"
        >
          {submitting ? "Sending…" : "Send enquiry"}
          {!submitting && <ArrowUpRightIcon />}
        </button>
        <p id={`${uid}-status`} role="status" aria-live="polite" className={cn("text-sm", status.kind === "error" ? "text-[#b42318]" : "text-ink-2")}>
          {status.kind === "error" ? status.message : "Fields marked optional can be left blank."}
        </p>
      </div>
    </form>
  );
}
