import type { Metadata } from "next";
import { PageStub } from "@/components/layout/PageStub";

export const metadata: Metadata = { title: "Contact", robots: { index: false } };

export default function Page() {
  return (
    <PageStub
      index="07"
      eyebrow="Start a Project"
      title="Contact"
      phase="Phase 5"
      description="The project enquiry form arrives with the enquiry backend in Phase 5. Until then, call or WhatsApp the studio."
    />
  );
}
