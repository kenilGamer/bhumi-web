import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { SettingsForm } from "./SettingsForm";

export const metadata: Metadata = { title: "Website settings" };

export default async function SettingsPage() {
  await requireUser("settings.edit");
  const s = await db().siteSettings.findUnique({ where: { id: 1 } });
  const socials = ((s?.socials as { label: string; href: string }[] | null) ?? []).map((x) => `${x.label} | ${x.href}`).join("\n");
  return (
    <>
      <PageHeader title="Website settings" description="Business details used across the public website." />
      <SettingsForm
        values={{
          businessName: s?.businessName ?? "",
          tagline: s?.tagline ?? "",
          description: s?.description ?? "",
          phonePrimary: s?.phonePrimary ?? "",
          phoneSecondary: s?.phoneSecondary ?? "",
          whatsapp: s?.whatsapp ? `+${s.whatsapp}` : "",
          email: s?.email ?? "",
          hours: s?.hours ?? "",
          addressLine: s?.addressLine ?? "",
          city: s?.city ?? "",
          region: s?.region ?? "",
          country: s?.country ?? "",
          socials,
          seoTitle: s?.seoTitle ?? "",
          seoDescription: s?.seoDescription ?? "",
        }}
      />
    </>
  );
}
