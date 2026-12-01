"use client";

import { useState } from "react";

import { Field } from "@/components/field";
import { ThemePicker } from "@/components/theme-picker";
import { usePaneStore } from "@/context/pane-store";
import { useToast } from "@/components/toast";
import { createId } from "@/lib/ids";
import { readImageFile } from "@/lib/media";
import { blockPhotoKey, writeMedia } from "@/lib/page-persist";
import type { PaneBlock, PaneType } from "@/types/pane";

const BLOCKS: { type: PaneType; label: string }[] = [
  { type: "link", label: "Link" },
  { type: "copy", label: "Copy" },
  { type: "photo", label: "Image" },
  { type: "text", label: "Text" },
];

export function StudioRail({
  selected,
  onSelectBlock,
}: {
  selected: "hero" | string | null;
  onSelectBlock: (id: string) => void;
}) {
  const {
    page,
    isPro,
    updateProfile,
    updateBlock,
    addBlock,
    removeBlock,
    moveBlock,
    cycleSize,
    setTheme,
    setUsername,
    setPublished,
    setVisibility,
    claimed,
    claim,
  } = usePaneStore();
  const { announce } = useToast();
  const [handleDraft, setHandleDraft] = useState<string | null>(null);
  const handle = handleDraft ?? page.username;
  const block =
    typeof selected === "string"
      ? (page.blocks.find((b) => b.id === selected) ?? null)
      : null;

  function add(type: PaneType) {
    const result = addBlock(type);
    if (!result.ok) {
      announce("Free pages hold 8 blocks. Upgrade for more.");
      return;
    }
    onSelectBlock(result.id);
  }

  return (
    <aside className="studio-rail" aria-label="Page settings">
      <section>
        <h2>Identity</h2>
        <Field id="name" label="Name">
          <input
            id="name"
            value={page.profile.displayName}
            autoComplete="nickname"
            onChange={(e) => updateProfile({ displayName: e.target.value })}
          />
        </Field>
        <Field id="handle" label="Username">
          <input
            id="handle"
            value={handle}
            autoComplete="username"
            spellCheck={false}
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
        <Field id="status" label="Status">
          <input
            id="status"
            value={page.profile.status ?? ""}
            placeholder="Open for commissions…"
            onChange={(e) => updateProfile({ status: e.target.value })}
          />
        </Field>
        <Field id="loc" label="Location">
          <input
            id="loc"
            value={page.profile.location ?? ""}
            placeholder="Manila…"
            onChange={(e) => updateProfile({ location: e.target.value })}
          />
        </Field>
        <Field id="bio" label="Introduction">
          <textarea
            id="bio"
            rows={3}
            value={page.profile.bio ?? ""}
            onChange={(e) => updateProfile({ bio: e.target.value })}
          />
        </Field>
        <Field id="cta-l" label="Call to action">
          <input
            id="cta-l"
            value={page.profile.ctaLabel ?? ""}
            placeholder="Book a slot…"
            onChange={(e) => updateProfile({ ctaLabel: e.target.value })}
          />
        </Field>
        <Field id="cta-u" label="CTA link">
          <input
            id="cta-u"
            type="url"
            inputMode="url"
            value={page.profile.ctaUrl ?? ""}
            placeholder="https://…"
            onChange={(e) => updateProfile({ ctaUrl: e.target.value })}
          />
        </Field>
        <Field
          id="avatar"
          label="Avatar"
          hint="Stays on this device in the prototype."
        >
          <input
            id="avatar"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              updateProfile({ avatarUrl: URL.createObjectURL(file) });
            }}
          />
        </Field>
        <Field id="socials" label="Social links">
          <div className="social-editor">
            {page.profile.socials.map((s) => (
              <div key={s.id} className="social-row">
                <input
                  aria-label="Label"
                  value={s.label}
                  onChange={(e) =>
                    updateProfile({
                      socials: page.profile.socials.map((x) =>
                        x.id === s.id ? { ...x, label: e.target.value } : x,
                      ),
                    })
                  }
                />
                <input
                  aria-label="URL"
                  value={s.url}
                  placeholder="https://…"
                  onChange={(e) =>
                    updateProfile({
                      socials: page.profile.socials.map((x) =>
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
                    ...page.profile.socials,
                    { id: createId("soc"), label: "", url: "" },
                  ],
                })
              }
            >
              Add social
            </button>
          </div>
        </Field>
      </section>

      <section>
        <h2>Blocks</h2>
        <div className="block-add">
          {BLOCKS.map((b) => (
            <button key={b.type} type="button" className="chip" onClick={() => add(b.type)}>
              {b.label}
            </button>
          ))}
        </div>
      </section>

      {block ? (
        <section>
          <h2>Selected block</h2>
          <BlockFields
            block={block}
            onChange={(patch) => updateBlock(block.id, patch)}
          />
          <div className="rail-actions">
            <button type="button" className="btn-ghost" onClick={() => cycleSize(block.id)}>
              Size {block.size}
            </button>
            <button type="button" className="btn-ghost" onClick={() => moveBlock(block.id, -1)}>
              Up
            </button>
            <button type="button" className="btn-ghost" onClick={() => moveBlock(block.id, 1)}>
              Down
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => removeBlock(block.id)}
            >
              Remove
            </button>
          </div>
        </section>
      ) : (
        <p className="rail-hint">Select a block on the page to edit it.</p>
      )}

      <section>
        <h2>Appearance</h2>
        <ThemePicker
          value={page.themeId}
          isPro={isPro}
          onChange={(id) => {
            const result = setTheme(id);
            if (!result.ok) announce("That theme is Pro.");
          }}
        />
      </section>

      <section>
        <h2>Publishing</h2>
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
            id="vis"
            value={page.visibility}
            onChange={(e) => setVisibility(e.target.value as "public" | "unlisted")}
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
      </section>
    </aside>
  );
}

function BlockFields({
  block,
  onChange,
}: {
  block: PaneBlock;
  onChange: (patch: Partial<PaneBlock>) => void;
}) {
  if (block.type === "copy") {
    return (
      <>
        <Field id="bk" label="Kind">
          <select
            id="bk"
            value={block.kind ?? "gcash"}
            onChange={(e) => onChange({ kind: e.target.value })}
          >
            <option value="gcash">GCash</option>
            <option value="maya">Maya</option>
            <option value="paypal">PayPal</option>
            <option value="discord">Discord</option>
            <option value="uid">Game UID</option>
            <option value="email">Email</option>
          </select>
        </Field>
        <Field id="bl" label="Label">
          <input
            id="bl"
            value={block.label}
            onChange={(e) => onChange({ label: e.target.value })}
          />
        </Field>
        <Field id="bv" label="Value">
          <input
            id="bv"
            spellCheck={false}
            value={block.value}
            onChange={(e) => onChange({ value: e.target.value })}
          />
        </Field>
      </>
    );
  }
  if (block.type === "link") {
    return (
      <>
        <Field id="ll" label="Label">
          <input
            id="ll"
            value={block.label}
            onChange={(e) => onChange({ label: e.target.value })}
          />
        </Field>
        <Field id="lu" label="URL">
          <input
            id="lu"
            type="url"
            value={block.url}
            onChange={(e) => onChange({ url: e.target.value })}
          />
        </Field>
      </>
    );
  }
  if (block.type === "photo") {
    return (
      <>
        <Field id="pf" label="Image">
          <input
            id="pf"
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const result = await readImageFile(file);
              if (!result.ok) return;
              await writeMedia(blockPhotoKey(block.id), result.blob);
              onChange({
                imageUrl: result.url,
                alt: block.alt || file.name,
              });
            }}
          />
        </Field>
        <Field id="pc" label="Caption">
          <input
            id="pc"
            value={block.caption ?? ""}
            onChange={(e) => onChange({ caption: e.target.value })}
          />
        </Field>
      </>
    );
  }
  return (
    <Field id="tb" label="Text">
      <textarea
        id="tb"
        rows={4}
        value={block.body}
        onChange={(e) => onChange({ body: e.target.value })}
      />
    </Field>
  );
}
