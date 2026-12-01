"use client";

import { useState } from "react";

import { Field } from "@/components/field";
import { SaveAction } from "@/components/save-action";
import { ThemePicker } from "@/components/theme-picker";
import { useToast } from "@/components/toast";
import { usePaneStore } from "@/context/pane-store";
import { createId } from "@/lib/ids";
import { readImageFile } from "@/lib/media";
import {
  AVATAR_MEDIA_KEY,
  BG_MEDIA_KEY,
  deleteMedia,
  writeMedia,
} from "@/lib/page-persist";
import type { BgPosition, BgSize, BlockRadius, GridGap, TypeScale } from "@/types/pane";

const TABS = [
  { id: "profile", label: "Profile" },
  { id: "appearance", label: "Appearance" },
  { id: "background", label: "Background" },
  { id: "layout", label: "Layout" },
  { id: "publishing", label: "Publishing" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function StudioCustomize({
  onClose,
  asSheet,
}: {
  onClose?: () => void;
  asSheet?: boolean;
}) {
  const [tab, setTab] = useState<TabId>("profile");

  return (
    <aside className={asSheet ? "inspector inspector-sheet-inner" : "inspector"} aria-label="Page customization">
      <div className="inspector-head">
        <h2>Customize</h2>
        {onClose ? (
          <button type="button" className="icon-btn" onClick={onClose}>
            <span className="sr-only">Close</span>
            <span aria-hidden="true">×</span>
          </button>
        ) : null}
      </div>
      <div className="cust-tabs" role="tablist" aria-label="Customization">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={tab === t.id ? "is-on" : ""}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="inspector-body" role="tabpanel">
        {tab === "profile" ? <ProfileTab /> : null}
        {tab === "appearance" ? <AppearanceTab /> : null}
        {tab === "background" ? <BackgroundTab /> : null}
        {tab === "layout" ? <LayoutTab /> : null}
        {tab === "publishing" ? <PublishingTab /> : null}
      </div>
      <div className="inspector-foot">
        {onClose ? (
          <button type="button" className="btn-ghost" onClick={onClose}>
            Close
          </button>
        ) : null}
        <SaveAction />
      </div>
    </aside>
  );
}

function ProfileTab() {
  const { page, updateProfile } = usePaneStore();
  const { announce } = useToast();
  const p = page.profile;

  return (
    <>
      <Field id="p-name" label="Name">
        <input
          name="display-name"
          autoComplete="nickname"
          value={p.displayName}
          onChange={(e) => updateProfile({ displayName: e.target.value })}
        />
      </Field>
      <Field id="p-bio" label="Bio">
        <textarea
          name="bio"
          rows={3}
          placeholder="A short introduction…"
          value={p.bio ?? ""}
          onChange={(e) => updateProfile({ bio: e.target.value })}
        />
      </Field>
      <Field id="p-av" label="Avatar" hint="Under 1.5 MB.">
        <input
          name="avatar"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const result = await readImageFile(file);
            if (!result.ok) {
              announce(result.reason);
              return;
            }
            await writeMedia(AVATAR_MEDIA_KEY, result.blob);
            updateProfile({ avatarUrl: result.url });
          }}
        />
      </Field>
      <Field id="p-soc" label="Social links">
        <div className="social-editor">
          {p.socials.map((s) => (
            <div key={s.id} className="social-row">
              <input
                aria-label="Label"
                placeholder="Label…"
                autoComplete="off"
                value={s.label}
                onChange={(e) =>
                  updateProfile({
                    socials: p.socials.map((x) =>
                      x.id === s.id ? { ...x, label: e.target.value } : x,
                    ),
                  })
                }
              />
              <input
                aria-label="URL"
                type="url"
                inputMode="url"
                placeholder="https://…"
                autoComplete="url"
                value={s.url}
                onChange={(e) =>
                  updateProfile({
                    socials: p.socials.map((x) =>
                      x.id === s.id ? { ...x, url: e.target.value } : x,
                    ),
                  })
                }
              />
            </div>
          ))}
          <button
            type="button"
            className="text-link"
            onClick={() =>
              updateProfile({
                socials: [
                  ...p.socials,
                  { id: createId("soc"), label: "", url: "" },
                ],
              })
            }
          >
            Add social
          </button>
        </div>
      </Field>
    </>
  );
}

function AppearanceTab() {
  const { page, isPro, setTheme } = usePaneStore();
  const { announce } = useToast();
  return (
    <>
      <p className="field-hint">Themes set page color, type, and block surfaces.</p>
      <ThemePicker
        value={page.themeId}
        isPro={isPro}
        onChange={(id) => {
          const result = setTheme(id);
          if (!result.ok) announce("That theme is Pro.");
        }}
      />
    </>
  );
}

function BackgroundTab() {
  const { page, updateAppearance } = usePaneStore();
  const { announce } = useToast();
  const a = page.appearance;

  return (
    <>
      <Field
        id="bg-file"
        label="Pane background"
        hint="Scaled to the pane card only. Fit keeps the whole photo; Fill crops to cover."
      >
        <input
          name="background"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const result = await readImageFile(file);
            if (!result.ok) {
              announce(result.reason);
              return;
            }
            const stored = await writeMedia(BG_MEDIA_KEY, result.blob);
            updateAppearance({
              backgroundUrl: result.url,
              backgroundStored: stored,
            });
            if (!stored) {
              announce("Saved for this session. Press Save — very large files need IndexedDB.");
            }
          }}
        />
      </Field>
      {a.backgroundUrl ? (
        <button
          type="button"
          className="text-link"
          onClick={() => {
            void deleteMedia(BG_MEDIA_KEY);
            updateAppearance({ backgroundUrl: "", backgroundStored: false });
          }}
        >
          Remove image
        </button>
      ) : (
        <p className="field-hint">No image. The theme color fills the pane.</p>
      )}
      <Field id="bg-pos" label="Position">
        <select
          name="bg-position"
          value={a.backgroundPosition}
          onChange={(e) =>
            updateAppearance({ backgroundPosition: e.target.value as BgPosition })
          }
        >
          <option value="center">Center</option>
          <option value="top">Top</option>
          <option value="bottom">Bottom</option>
        </select>
      </Field>
      <Field id="bg-size" label="Size">
        <select
          name="bg-size"
          value={a.backgroundSize}
          onChange={(e) =>
            updateAppearance({ backgroundSize: e.target.value as BgSize })
          }
        >
          <option value="cover">Fill pane</option>
          <option value="contain">Fit whole photo</option>
        </select>
      </Field>
      <label className="check-row">
        <input
          type="checkbox"
          checked={a.overlay}
          onChange={(e) => updateAppearance({ overlay: e.target.checked })}
        />
        Overlay for contrast
      </label>
      <Field
        id="bg-op"
        label={`Overlay opacity (${a.overlayOpacity}%)`}
      >
        <input
          name="overlay-opacity"
          type="range"
          min={10}
          max={80}
          step={5}
          value={a.overlayOpacity}
          disabled={!a.overlay}
          onChange={(e) =>
            updateAppearance({ overlayOpacity: Number(e.target.value) })
          }
        />
      </Field>
    </>
  );
}

function LayoutTab() {
  const { page, updateAppearance } = usePaneStore();
  const a = page.appearance;
  return (
    <>
      <Field id="type" label="Typography">
        <select
          name="type-scale"
          value={a.typeScale}
          onChange={(e) =>
            updateAppearance({ typeScale: e.target.value as TypeScale })
          }
        >
          <option value="sm">Compact</option>
          <option value="md">Regular</option>
          <option value="lg">Editorial</option>
        </select>
      </Field>
      <Field id="rad" label="Block corners">
        <select
          name="radius"
          value={a.blockRadius}
          onChange={(e) =>
            updateAppearance({ blockRadius: e.target.value as BlockRadius })
          }
        >
          <option value="sharp">Sharp</option>
          <option value="soft">Soft</option>
        </select>
      </Field>
      <Field id="gap" label="Grid spacing">
        <select
          name="gap"
          value={a.gridGap}
          onChange={(e) =>
            updateAppearance({ gridGap: e.target.value as GridGap })
          }
        >
          <option value="tight">Tight</option>
          <option value="regular">Regular</option>
          <option value="loose">Loose</option>
        </select>
      </Field>
      <p className="field-hint">
        Select a block on the page to resize or reorder it.
      </p>
    </>
  );
}

function PublishingTab() {
  const { page, claimed, setUsername, setPublished, setVisibility, claim } =
    usePaneStore();
  const { announce } = useToast();
  const [handleDraft, setHandleDraft] = useState<string | null>(null);
  const handle = handleDraft ?? page.username;

  return (
    <>
      <Field id="pub-user" label="Public URL">
        <input
          name="username"
          autoComplete="username"
          spellCheck={false}
          value={handle}
          onChange={(e) => setHandleDraft(e.target.value)}
          onBlur={(e) => {
            const result = setUsername(e.target.value);
            if (!result.ok) {
              announce(result.reason);
              setHandleDraft(null);
              return;
            }
            setHandleDraft(null);
          }}
        />
      </Field>
      <p className="field-hint" translate="no">
        /{page.username}
      </p>
      <label className="check-row">
        <input
          type="checkbox"
          checked={page.published}
          onChange={(e) => setPublished(e.target.checked)}
        />
        Published
      </label>
      <Field id="vis" label="Visibility">
        <select
          name="visibility"
          value={page.visibility}
          onChange={(e) =>
            setVisibility(e.target.value as "public" | "unlisted")
          }
        >
          <option value="public">Public</option>
          <option value="unlisted">Unlisted</option>
        </select>
      </Field>
      {!claimed ? (
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            const result = claim(handle);
            if (!result.ok) {
              announce(result.reason);
              return;
            }
            announce(`Claimed @${handle.replace(/^@/, "")}.`);
          }}
        >
          Claim this URL
        </button>
      ) : null}
    </>
  );
}
