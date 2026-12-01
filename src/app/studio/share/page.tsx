import type { Metadata } from "next";

import { SettingsClient } from "@/app/(app)/settings/settings-client";

export const metadata: Metadata = {
  title: "Share",
};

export default function StudioSharePage() {
  return (
    <div className="studio-panel">
      <SettingsClient />
    </div>
  );
}
