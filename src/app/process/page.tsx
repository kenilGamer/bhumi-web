import type { Metadata } from "next";
import { PageStub } from "@/components/layout/PageStub";

export const metadata: Metadata = { title: "Process", robots: { index: false } };

export default function Page() {
  return (
    <PageStub
      index="04"
      eyebrow="Five Stages"
      title="Process"
      phase="Phase 4"
      description="Discovery, concept, design development, execution and handover — how a Bhumi project moves from brief to keys."
    />
  );
}
