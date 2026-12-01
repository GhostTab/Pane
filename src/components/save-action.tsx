"use client";

import { useState } from "react";

import { useToast } from "@/components/toast";
import { usePaneStore } from "@/context/pane-store";

export function SaveAction({
  onSaved,
}: {
  onSaved?: () => void;
}) {
  const { savePage } = usePaneStore();
  const { announce } = useToast();
  const [busy, setBusy] = useState(false);

  return (
    <button
      type="button"
      className="btn-primary"
      disabled={busy}
      onClick={async () => {
        if (busy) return;
        setBusy(true);
        const started = Date.now();
        const result = await savePage();
        const wait = 320 - (Date.now() - started);
        if (wait > 0) {
          await new Promise((r) => window.setTimeout(r, wait));
        }
        setBusy(false);
        if (!result.ok) {
          announce(result.reason);
          return;
        }
        announce("Saved.");
        onSaved?.();
      }}
    >
      {busy ? "Saving…" : "Save"}
    </button>
  );
}
