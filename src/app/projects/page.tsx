import type { Metadata } from "next";
import { PageStub } from "@/components/layout/PageStub";

export const metadata: Metadata = { title: "Projects", robots: { index: false } };

export default function Page() {
  return (
    <PageStub
      index="02"
      eyebrow="Selected Work"
      title="Projects"
      phase="Phase 4"
      description="An editorial portfolio of residential and commercial interiors, with filters and full case studies."
    />
  );
}
