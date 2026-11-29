import type { Metadata } from "next";
import { PageStub } from "@/components/layout/PageStub";

export const metadata: Metadata = { title: "Services", robots: { index: false } };

export default function Page() {
  return (
    <PageStub
      index="03"
      eyebrow="What We Design"
      title="Services"
      phase="Phase 4"
      description="Residential and commercial interiors, modular kitchens, space planning, turnkey delivery, renovation and styling."
    />
  );
}
