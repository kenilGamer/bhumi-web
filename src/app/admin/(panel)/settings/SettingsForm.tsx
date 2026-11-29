"use client";

import { useActionState } from "react";
import { FormStatus, SubmitButton, TextArea, TextInput, type ActionState } from "@/components/admin/form";
import { saveSettings } from "./actions";

export type SettingsValues = {
  businessName: string;
  tagline: string;
  description: string;
  phonePrimary: string;
  phoneSecondary: string;
  whatsapp: string;
  email: string;
  hours: string;
  addressLine: string;
  city: string;
  region: string;
  country: string;
  socials: string;
  seoTitle: string;
  seoDescription: string;
};

function Group({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return (
    <fieldset className="grid gap-5 rounded-card border border-line bg-white p-5 sm:grid-cols-2">
      <legend className="text-label px-1 text-ink-2">{title}</legend>
      {note && <p className="-mt-2 text-xs text-ink-2 sm:col-span-2">{note}</p>}
      {children}
    </fieldset>
  );
}

export function SettingsForm({ values }: { values: SettingsValues }) {
  const [state, action] = useActionState<ActionState, FormData>(saveSettings, {});
  const e = state.fields ?? {};
  return (
    <form action={action} className="flex flex-col gap-6">
      <Group title="Business">
        <TextInput name="businessName" label="Business name" defaultValue={values.businessName} required error={e.businessName} />
        <TextInput name="tagline" label="Tagline" defaultValue={values.tagline} required error={e.tagline} />
        <TextArea name="description" label="Short description" defaultValue={values.description} required rows={3} className="sm:col-span-2" hint="Used in the footer and as the default search description." error={e.description} />
      </Group>
      <Group title="Contact" note="Shown in the header menu, footer, contact page and enquiry confirmations.">
        <TextInput name="phonePrimary" label="Primary phone" defaultValue={values.phonePrimary} required error={e.phonePrimary} />
        <TextInput name="phoneSecondary" label="Secondary phone" defaultValue={values.phoneSecondary} error={e.phoneSecondary} hint="Optional" />
        <TextInput name="whatsapp" label="WhatsApp number" defaultValue={values.whatsapp} required error={e.whatsapp} hint="Used for every WhatsApp button on the site." />
        <TextInput name="email" label="Email" type="email" defaultValue={values.email} required error={e.email} />
        <TextInput name="hours" label="Studio hours" defaultValue={values.hours} required error={e.hours} />
      </Group>
      <Group title="Location">
        <TextInput name="addressLine" label="Street address" defaultValue={values.addressLine} error={e.addressLine} hint="Optional — leave empty to show only the city." className="sm:col-span-2" />
        <TextInput name="city" label="City" defaultValue={values.city} required error={e.city} />
        <TextInput name="region" label="State" defaultValue={values.region} required error={e.region} />
        <TextInput name="country" label="Country" defaultValue={values.country} required error={e.country} />
      </Group>
      <Group title="Social & SEO">
        <TextArea name="socials" label="Social links" defaultValue={values.socials} rows={3} className="sm:col-span-2" hint="One per line: Label | https://…" error={e.socials} />
        <TextInput name="seoTitle" label="Default page title" defaultValue={values.seoTitle} error={e.seoTitle} hint="Optional" />
        <TextInput name="seoDescription" label="Default search description" defaultValue={values.seoDescription} error={e.seoDescription} hint="Optional" />
      </Group>
      <div className="sticky bottom-0 -mx-4 flex items-center gap-4 border-t border-line bg-background/95 px-4 py-4 backdrop-blur sm:-mx-8 sm:px-8">
        <SubmitButton>Save settings</SubmitButton>
        <FormStatus state={state} />
      </div>
    </form>
  );
}
