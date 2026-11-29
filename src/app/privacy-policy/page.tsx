import type { Metadata } from "next";
import { PageStub } from "@/components/layout/PageStub";

export const metadata: Metadata = { title: "Privacy Policy", robots: { index: false } };

export default function Page() {
  return (
    <PageStub
      index="—"
      eyebrow="Legal"
      title="Privacy Policy"
      phase="Phase 7"
      description="How enquiry information is collected, stored and used."
    />
  );
}
