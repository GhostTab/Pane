"use client";

import { useState } from "react";

import { Field } from "@/components/field";
import { Sheet } from "@/components/sheet";
import { usePaneStore } from "@/context/pane-store";
import { normalizeUsername, suggestUsername } from "@/lib/username";

export function ClaimSheet({
  open,
  onClose,
  onClaimed,
}: {
  open: boolean;
  onClose: () => void;
  onClaimed: (username: string) => void;
}) {
  const { page, claim } = usePaneStore();
  const [handle, setHandle] = useState(page.username === "you" ? "" : page.username);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function submit() {
    setBusy(true);
    const result = claim(handle);
    setBusy(false);
    if (!result.ok) {
      setError(result.reason);
      return;
    }
    onClaimed(normalizeUsername(handle));
  }

  return (
    <Sheet
      open={open}
      title="Claim your link"
      onClose={onClose}
      footer={
        <button
          type="button"
          className="btn-primary"
          onClick={submit}
          disabled={busy}
        >
          {busy ? "Saving…" : "Save (demo)"}
        </button>
      }
    >
      <p className="lede">Saved on this device until accounts ship.</p>
      <Field id="claim-user" label="Username" error={error}>
        <input
          id="claim-user"
          name="username"
          autoComplete="username"
          spellCheck={false}
          inputMode="text"
          placeholder="yourname…"
          value={handle}
          aria-invalid={Boolean(error)}
          onChange={(e) => {
            setHandle(e.target.value);
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
          }}
        />
      </Field>
      {error ? (
        <button
          type="button"
          className="text-link"
          onClick={() => setHandle(suggestUsername(handle))}
        >
          Try a suggestion
        </button>
      ) : null}
    </Sheet>
  );
}
