"use client";

import { ToastProvider } from "@/components/toast";
import { PaneProvider } from "@/context/pane-store";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <PaneProvider>{children}</PaneProvider>
    </ToastProvider>
  );
}
