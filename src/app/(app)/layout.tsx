import { Suspense } from "react";

import { AppNav } from "@/components/app-nav";
import { BrandMark } from "@/components/brand-mark";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <BrandMark href="/canvas" />
      </header>
      <main id="content" className="page">
        {children}
      </main>
      <Suspense fallback={null}>
        <AppNav />
      </Suspense>
    </div>
  );
}
