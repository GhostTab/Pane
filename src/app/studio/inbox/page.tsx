import type { Metadata } from "next";

import { InboxClient } from "@/app/(app)/inbox/inbox-client";

export const metadata: Metadata = {
  title: "Inbox",
};

export default function StudioInboxPage() {
  return (
    <div className="studio-panel">
      <InboxClient />
    </div>
  );
}
