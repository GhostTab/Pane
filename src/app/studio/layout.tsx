import type { Metadata } from "next";
import { Suspense } from "react";

import { StudioShell } from "@/components/studio-shell";

export const metadata: Metadata = {
  title: "Studio",
  description: "Build and publish your personal Pane page.",
};

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<p className="studio-loading">Loading studio…</p>}>
      <StudioShell>{children}</StudioShell>
    </Suspense>
  );
}
