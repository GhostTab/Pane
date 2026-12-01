"use client";

import Link from "next/link";
import { useState } from "react";

import { Field } from "@/components/field";
import { UpgradeSheet } from "@/components/upgrade-sheet";
import { useToast } from "@/components/toast";
import { usePaneStore } from "@/context/pane-store";
import { copyText } from "@/lib/copy-text";
import { downloadStoryPng } from "@/lib/story-export";

export function SettingsClient() {
  const { page, claimed, isPro, setUsername, claim, savePage } = usePaneStore();
  const { announce } = useToast();
  const [handleOverride, setHandleOverride] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const path = `/${page.username}`;
  const handle = handleOverride ?? page.username;

  return (
    <>
      <h1 className="page-title">Share</h1>

      <section className="section section-flush">
        <h2>Link</h2>
        <div className="copy-row">
          <code translate="no">{path}</code>
          <button
            type="button"
            className="btn-ghost"
            onClick={async () => {
              const abs =
                typeof window !== "undefined"
                  ? `${window.location.origin}${path}`
                  : path;
              const ok = await copyText(abs);
              announce(ok ? "Link copied." : "Copy failed.");
            }}
          >
            Copy
          </button>
        </div>
        <div className="settings-actions">
          <Link className="text-link" href={path}>
            Open page
          </Link>
          <button
            type="button"
            className="text-link"
            onClick={() => {
              downloadStoryPng(page);
              announce("Story card downloaded.");
            }}
          >
            Download Story
          </button>
        </div>
      </section>

      <section className="section">
        <h2>Username</h2>
        <Field id="set-user" label="Username" error={error}>
          <input
            id="set-user"
            name="username"
            autoComplete="username"
            spellCheck={false}
            value={handle}
            aria-invalid={Boolean(error)}
            onChange={(e) => {
              setHandleOverride(e.target.value);
              setError(null);
            }}
          />
        </Field>
        <button
          type="button"
          className="btn-primary"
          disabled={saving}
          onClick={async () => {
            if (saving) return;
            const result = claimed ? setUsername(handle) : claim(handle);
            if (!result.ok) {
              setError(result.reason);
              return;
            }
            setSaving(true);
            const saved = await savePage();
            setSaving(false);
            if (!saved.ok) {
              setError(saved.reason);
              announce(saved.reason);
              return;
            }
            announce(`Saved @${handle.replace(/^@/, "")}.`);
          }}
        >
          {saving ? "Saving…" : "Save"}
        </button>
        {!claimed ? (
          <p className="muted-line">Claim a handle to publish this page.</p>
        ) : null}
      </section>

      <section className="section">
        <h2>Pro</h2>
        {isPro ? (
          <p>Pro is on. Premium themes are unlocked.</p>
        ) : (
          <>
            <p>PS2 and Receipt themes, unlimited panes, all-time stats.</p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setUpgradeOpen(true)}
            >
              Upgrade
            </button>
          </>
        )}
      </section>

      <UpgradeSheet open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
    </>
  );
}
