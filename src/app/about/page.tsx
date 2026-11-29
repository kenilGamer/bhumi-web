import type { Metadata } from "next";
import { PageStub } from "@/components/layout/PageStub";

export const metadata: Metadata = { title: "About", robots: { index: false } };

export default function Page() {
  return (
    <PageStub
      index="05"
      eyebrow="The Studio"
      title="About Bhumi"
      phase="Phase 4"
      description="The studio, its design philosophy, approach and team."
    />
  );
}
