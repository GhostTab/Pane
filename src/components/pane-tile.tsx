"use client";

import { useEffect, useState } from "react";

import { copyText } from "@/lib/copy-text";
import { localPreviewFallback, requestLinkPreview } from "@/lib/link-meta";
import { cssUrl } from "@/lib/media";
import { useToast } from "@/components/toast";
import { usePaneStore } from "@/context/pane-store";
import type { LinkPane, PaneBlock } from "@/types/pane";

type Mode = "edit" | "public";

export function PaneTile({
  pane,
  mode,
  selected,
  draggable,
  onSelect,
  onTap,
  onDragStart,
}: {
  pane: PaneBlock;
  mode: Mode;
  selected?: boolean;
  draggable?: boolean;
  onSelect?: () => void;
  onTap?: () => void;
  onDragStart?: (e: React.DragEvent) => void;
}) {
  const { announce } = useToast();

  async function handleCopy(label: string, value: string) {
    const ok = await copyText(value);
    announce(ok ? `Copied ${label}.` : "Couldn’t copy. Select the text instead.");
    onTap?.();
  }

  const className = [
    "tile",
    `tile-${pane.size}`,
    `tile-${pane.type}`,
    selected ? "is-selected" : "",
    pane.type === "link" && pane.previewImage ? "has-preview" : "",
    pane.type === "photo" && pane.imageUrl ? "has-photo" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const drag =
    mode === "edit" && draggable ? (
      <button
        type="button"
        className="tile-drag"
        draggable
        aria-label="Drag to reorder"
        onDragStart={onDragStart}
      >
        <span aria-hidden="true">⋮⋮</span>
      </button>
    ) : null;

  const hit =
    mode === "edit" ? (
      <button type="button" className="tile-hit" onClick={onSelect}>
        <span className="sr-only">Edit {pane.type}</span>
      </button>
    ) : null;

  if (pane.type === "copy") {
    return (
      <article className={className}>
        {drag}
        {mode === "edit" ? (
          hit
        ) : (
          <button
            type="button"
            className="tile-hit"
            onClick={() => handleCopy(pane.label, pane.value)}
          >
            <span className="sr-only">Copy {pane.label}</span>
          </button>
        )}
        <div className="tile-inner">
          <p className="tile-label">{pane.label}</p>
          <p className="tile-mono">{pane.value || "Add a value"}</p>
          {mode === "public" ? (
            <span className="tile-hint" aria-hidden="true">
              Copy
            </span>
          ) : null}
        </div>
      </article>
    );
  }

  if (pane.type === "link") {
    return (
      <LinkTile
        pane={pane}
        mode={mode}
        className={className}
        drag={drag}
        hit={hit}
        onTap={onTap}
      />
    );
  }

  if (pane.type === "photo") {
    return (
      <article className={className}>
        {pane.imageUrl ? <TileMedia src={pane.imageUrl} /> : null}
        {drag}
        {hit}
        {pane.imageUrl ? (
          <>
            <span className="sr-only">{pane.alt || pane.caption || "Photo"}</span>
            {pane.heading || pane.caption ? (
              <div className="tile-photo-copy">
                {pane.heading ? (
                  <p className="tile-name-sm">{pane.heading}</p>
                ) : null}
                {pane.caption ? (
                  <p className="tile-caption-inline">{pane.caption}</p>
                ) : null}
              </div>
            ) : null}
          </>
        ) : (
          <div className="tile-inner">
            <p className="tile-label">Photo</p>
            <p className="tile-note">Add an image</p>
            {pane.caption ? <p className="tile-url">{pane.caption}</p> : null}
          </div>
        )}
      </article>
    );
  }

  return (
    <article className={className}>
      {drag}
      {hit}
      <div className="tile-inner tile-text-copy">
        {pane.heading ? <p className="tile-label">{pane.heading}</p> : null}
        <p className="tile-note">{pane.body || "Write a short note…"}</p>
      </div>
    </article>
  );
}

function LinkTile({
  pane,
  mode,
  className,
  drag,
  hit,
  onTap,
}: {
  pane: LinkPane;
  mode: Mode;
  className: string;
  drag: React.ReactNode;
  hit: React.ReactNode;
  onTap?: () => void;
}) {
  const { updateBlock } = usePaneStore();
  const fallback = localPreviewFallback(pane.url);
  const [fetched, setFetched] = useState<{
    image: string;
    title: string;
    description: string;
    source: string;
  } | null>(null);

  useEffect(() => {
    if (!pane.url.trim()) {
      setFetched(null);
      return;
    }
    let cancelled = false;
    void requestLinkPreview(pane.url).then((result) => {
      if (cancelled || !result.ok) return;
      const { data } = result;
      setFetched(data);
      if (mode !== "edit" || pane.imageLocked) return;
      updateBlock(pane.id, {
        ...(data.image ? { previewImage: data.image } : {}),
        ...(data.title ? { previewTitle: data.title } : {}),
        ...(data.description ? { previewDescription: data.description } : {}),
        source: data.source,
        label:
          !pane.label || pane.label === "Link"
            ? data.title || pane.label
            : pane.label,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [pane.url, pane.id, pane.imageLocked, mode, updateBlock]);

  const image = pane.previewImage || fetched?.image || fallback.image || "";
  const title = pane.previewTitle || fetched?.title || pane.label || "Link";
  const description = pane.previewDescription || fetched?.description || "";
  const host =
    pane.source ||
    fetched?.source ||
    fallback.source ||
    pane.url.replace(/^https?:\/\//, "").split("/")[0];

  return (
    <article className={`${className}${image ? " has-preview" : ""}`}>
      {image ? <TileMedia src={image} /> : null}
      {image ? <span className="tile-veil" aria-hidden="true" /> : null}
      {drag}
      {mode === "edit" ? (
        hit
      ) : (
        <a
          className="tile-hit"
          href={pane.url}
          target="_blank"
          rel="noreferrer noopener"
          onClick={onTap}
        >
          <span className="sr-only">Open {title}</span>
        </a>
      )}
      <div className="tile-inner tile-link-copy">
        {image ? null : <p className="tile-label">{host}</p>}
        <p className="tile-name-sm">{title}</p>
        {image ? null : description ? (
          <p className="tile-url">{description}</p>
        ) : pane.url ? (
          <p className="tile-url truncate">
            {pane.url.replace(/^https?:\/\//, "")}
          </p>
        ) : null}
      </div>
    </article>
  );
}

function TileMedia({ src }: { src: string }) {
  return (
    <div
      className="tile-preview-img"
      style={{ backgroundImage: cssUrl(src) }}
      aria-hidden="true"
    />
  );
}
