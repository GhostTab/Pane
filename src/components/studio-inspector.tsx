"use client";

import { useEffect, useId, useRef, useState } from "react";

import { Field } from "@/components/field";
import { SaveAction } from "@/components/save-action";
import { useToast } from "@/components/toast";
import { usePaneStore } from "@/context/pane-store";
import { detectSource, normalizeUrl, requestLinkPreview } from "@/lib/link-meta";
import { readImageFile } from "@/lib/media";
import { blockPhotoKey, blockPreviewKey, writeMedia } from "@/lib/page-persist";
import type { PaneBlock } from "@/types/pane";

export function StudioInspector({
  selected,
  onClose,
  asSheet,
}: {
  selected: "hero" | string;
  onClose: () => void;
  asSheet: boolean;
}) {
  const { page, updateBlock, removeBlock, moveBlock, cycleSize } =
    usePaneStore();
  const block =
    selected === "hero"
      ? null
      : (page.blocks.find((b) => b.id === selected) ?? null);
  const title =
    selected === "hero"
      ? "Identity"
      : block
        ? block.type === "copy"
          ? "Copy handle"
          : block.type === "link"
            ? "Link"
            : block.type === "photo"
              ? "Photo"
              : "Text"
        : "Block";

  const body = block ? (
    <BlockFields
      block={block}
      onChange={(patch) => updateBlock(block.id, patch)}
      onRemove={() => {
        removeBlock(block.id);
        onClose();
      }}
      onMove={(dir) => moveBlock(block.id, dir)}
      onSize={() => cycleSize(block.id)}
    />
  ) : (
    <HeroFields />
  );

  if (asSheet) {
    return (
      <SheetPanel title={title} onClose={onClose}>
        {body}
      </SheetPanel>
    );
  }

  return (
    <aside className="inspector" aria-label={title}>
      <div className="inspector-head">
        <h2>{title}</h2>
        <button type="button" className="icon-btn" onClick={onClose}>
          <span className="sr-only">Close inspector</span>
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div className="inspector-body">{body}</div>
      <div className="inspector-foot">
        <button type="button" className="btn-ghost" onClick={onClose}>
          Cancel
        </button>
        <SaveAction />
      </div>
    </aside>
  );
}

function SheetPanel({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const start = panelRef.current?.querySelector<HTMLElement>(
      "input, textarea, select, button",
    );
    start?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    }
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="sheet-root inspector-sheet">
      <button
        type="button"
        className="sheet-backdrop"
        aria-label="Close editor"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="sheet-panel inspector-drawer"
      >
        <div className="sheet-grab" aria-hidden="true" />
        <div className="sheet-head">
          <h2 id={titleId} className="sheet-title">
            {title}
          </h2>
          <button type="button" className="icon-btn" onClick={onClose}>
            <span className="sr-only">Back to preview</span>
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="sheet-body">{children}</div>
        <div className="inspector-foot">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <SaveAction />
        </div>
      </div>
    </div>
  );
}

function HeroFields() {
  const { page, updateProfile } = usePaneStore();
  const { announce } = useToast();
  const p = page.profile;

  return (
    <>
      <Field id="name" label="Name">
        <input
          name="name"
          autoComplete="nickname"
          value={p.displayName}
          onChange={(e) => updateProfile({ displayName: e.target.value })}
        />
      </Field>
      <Field id="status" label="Status">
        <input
          name="status"
          autoComplete="off"
          placeholder="Open for commissions…"
          value={p.status ?? ""}
          onChange={(e) => updateProfile({ status: e.target.value })}
        />
      </Field>
      <Field id="loc" label="Location">
        <input
          name="location"
          autoComplete="address-level2"
          placeholder="Manila…"
          value={p.location ?? ""}
          onChange={(e) => updateProfile({ location: e.target.value })}
        />
      </Field>
      <Field id="bio" label="Introduction">
        <textarea
          name="bio"
          rows={3}
          placeholder="A short introduction…"
          value={p.bio ?? ""}
          onChange={(e) => updateProfile({ bio: e.target.value })}
        />
      </Field>
      <Field id="cta-l" label="Call to action">
        <input
          name="cta-label"
          autoComplete="off"
          placeholder="Book a slot…"
          value={p.ctaLabel ?? ""}
          onChange={(e) => updateProfile({ ctaLabel: e.target.value })}
        />
      </Field>
      <Field id="cta-u" label="CTA link">
        <input
          name="cta-url"
          type="url"
          inputMode="url"
          autoComplete="url"
          placeholder="https://…"
          value={p.ctaUrl ?? ""}
          onChange={(e) => updateProfile({ ctaUrl: e.target.value })}
        />
      </Field>
      <Field
        id="avatar"
        label="Avatar"
        hint="JPG, PNG, WebP, or GIF. Under 1.5 MB."
      >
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
            updateProfile({ avatarUrl: result.url });
          }}
        />
      </Field>
    </>
  );
}

function BlockFields({
  block,
  onChange,
  onRemove,
  onMove,
  onSize,
}: {
  block: PaneBlock;
  onChange: (patch: Partial<PaneBlock>) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
  onSize: () => void;
}) {
  const { announce } = useToast();
  const [busy, setBusy] = useState(false);

  async function loadPreview(url: string) {
    const href = normalizeUrl(url);
    if (!href) return;
    setBusy(true);
    const result = await requestLinkPreview(href);
    setBusy(false);
    if (!result.ok) {
      announce(result.reason);
      onChange({ source: detectSource(href) });
      return;
    }
    const { data } = result;
    onChange({
      source: data.source,
      previewTitle: data.title || (block.type === "link" ? block.previewTitle : undefined),
      previewDescription:
        data.description || (block.type === "link" ? block.previewDescription : undefined),
      previewImage:
        block.type === "link" && block.imageLocked ? block.previewImage : data.image,
      label:
        block.type === "link" && (!block.label || block.label === "Link")
          ? data.title || block.label
          : block.type === "link"
            ? block.label
            : undefined,
    } as Partial<PaneBlock>);
  }

  return (
    <>
      {block.type === "copy" ? (
        <>
          <Field id="bk" label="Kind">
            <select
              name="kind"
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
              name="label"
              autoComplete="off"
              value={block.label}
              onChange={(e) => onChange({ label: e.target.value })}
            />
          </Field>
          <Field id="bv" label="Value">
            <input
              name="value"
              spellCheck={false}
              autoComplete="off"
              placeholder="09XX XXX XXXX…"
              value={block.value}
              onChange={(e) => onChange({ value: e.target.value })}
            />
          </Field>
        </>
      ) : null}

      {block.type === "link" ? (
        <>
          <Field id="lu" label="URL">
            <input
              name="url"
              type="url"
              inputMode="url"
              autoComplete="url"
              placeholder="https://…"
              value={block.url}
              onChange={(e) => onChange({ url: e.target.value, source: detectSource(e.target.value) })}
              onPaste={() => {
                window.setTimeout(() => {
                  const el = document.querySelector<HTMLInputElement>('input[name="url"]');
                  if (el?.value) void loadPreview(el.value.trim());
                }, 0);
              }}
              onBlur={(e) => {
                void loadPreview(e.target.value.trim());
              }}
            />
          </Field>
          <p className="field-hint" aria-live="polite">
            {busy ? "Fetching preview…" : block.source ? `Source: ${block.source}` : "Paste a URL, then leave the field."}
          </p>
          <Field id="ll" label="Title">
            <input
              name="link-title"
              autoComplete="off"
              value={block.label}
              onChange={(e) => onChange({ label: e.target.value })}
            />
          </Field>
          <Field id="ld" label="Description">
            <input
              name="link-desc"
              autoComplete="off"
              placeholder="Optional line…"
              value={block.previewDescription ?? ""}
              onChange={(e) => onChange({ previewDescription: e.target.value })}
            />
          </Field>
          <Field
            id="li"
            label="Preview image"
            hint="Fetched automatically. Upload to override."
          >
            <input
              name="link-image"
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
                await writeMedia(blockPreviewKey(block.id), result.blob);
                onChange({ previewImage: result.url, imageLocked: true });
              }}
            />
          </Field>
          {block.imageLocked ? (
            <button
              type="button"
              className="text-link"
              onClick={() => {
                onChange({ imageLocked: false });
                void loadPreview(block.url);
              }}
            >
              Use fetched image
            </button>
          ) : null}
        </>
      ) : null}

      {block.type === "photo" ? (
        <>
          <Field
            id="pf"
            label="Image"
            hint="JPG, PNG, WebP, or GIF. Under 1.5 MB."
          >
            <input
              name="photo"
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
                await writeMedia(blockPhotoKey(block.id), result.blob);
                onChange({
                  imageUrl: result.url,
                  alt: block.alt || file.name,
                });
              }}
            />
          </Field>
          <Field id="ph" label="Overlay heading">
            <input
              name="photo-heading"
              autoComplete="off"
              placeholder="Optional…"
              value={block.heading ?? ""}
              onChange={(e) => onChange({ heading: e.target.value })}
            />
          </Field>
          <Field id="pc" label="Caption">
            <input
              name="caption"
              autoComplete="off"
              placeholder="Optional…"
              value={block.caption ?? ""}
              onChange={(e) => onChange({ caption: e.target.value })}
            />
          </Field>
        </>
      ) : null}

      {block.type === "text" ? (
        <>
          <Field id="th" label="Heading">
            <input
              name="heading"
              autoComplete="off"
              placeholder="Optional…"
              value={block.heading ?? ""}
              onChange={(e) => onChange({ heading: e.target.value })}
            />
          </Field>
          <Field id="tb" label="Text">
            <textarea
              name="body"
              rows={5}
              placeholder="Write a short note…"
              value={block.body}
              onChange={(e) => onChange({ body: e.target.value })}
            />
          </Field>
        </>
      ) : null}

      <div className="rail-actions">
        <button type="button" className="btn-ghost" onClick={onSize}>
          Size {block.size}
        </button>
        <button type="button" className="btn-ghost" onClick={() => onMove(-1)}>
          Move up
        </button>
        <button type="button" className="btn-ghost" onClick={() => onMove(1)}>
          Move down
        </button>
        <button type="button" className="btn-ghost danger" onClick={onRemove}>
          Remove
        </button>
      </div>
    </>
  );
}
