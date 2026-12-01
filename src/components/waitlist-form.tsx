"use client";

import { useState } from "react";

import { Field } from "@/components/field";
import { UpgradeSheet } from "@/components/upgrade-sheet";
import { usePaneStore } from "@/context/pane-store";
import { useToast } from "@/components/toast";

export function WaitlistForm() {
  const { reserveHandle } = usePaneStore();
  const { announce } = useToast();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const result = reserveHandle(username, email);
    setBusy(false);
    if (!result.ok) {
      setError(result.reason);
      return;
    }
    setDone(username.replace(/^@/, "").toLowerCase());
    announce("Handle reserved on this device.");
  }

  if (done) {
    return (
      <div className="waitlist-done">
        <p>
          <strong translate="no">@{done}</strong> is reserved here. Early bird
          Pro is ₱129.
        </p>
        <button
          type="button"
          className="btn-primary"
          onClick={() => setUpgradeOpen(true)}
        >
          Unlock early bird
        </button>
        <UpgradeSheet open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
      </div>
    );
  }

  return (
    <form className="waitlist" onSubmit={submit} noValidate>
      <Field id="wuser" label="Username" error={error}>
        <input
          id="wuser"
          name="username"
          autoComplete="username"
          spellCheck={false}
          placeholder="yourname…"
          value={username}
          aria-invalid={Boolean(error)}
          onChange={(e) => {
            setUsername(e.target.value);
            setError(null);
          }}
        />
      </Field>
      <Field id="wemail" label="Email">
        <input
          id="wemail"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          placeholder="you@email.com…"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>
      <button type="submit" className="btn-primary" disabled={busy}>
        {busy ? "Reserving…" : "Reserve"}
      </button>
    </form>
  );
}
