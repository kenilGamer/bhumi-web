import type { Metadata } from "next";
import { PageStub } from "@/components/layout/PageStub";

export const metadata: Metadata = { title: "Insights", robots: { index: false } };

export default function Page() {
  return (
    <PageStub
      index="06"
      eyebrow="Journal"
      title="Insights"
      phase="Phase 4"
      description="Articles on materials, planning and living well in Gujarat homes."
    />
  );
}
