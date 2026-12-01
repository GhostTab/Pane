"use client";

import { useState } from "react";

import { PageDocument } from "@/components/page-document";
import { StudioCustomize } from "@/components/studio-customize";
import { StudioInspector } from "@/components/studio-inspector";
import { useToast } from "@/components/toast";
import { usePaneStore } from "@/context/pane-store";
import { useMediaQuery } from "@/lib/use-media";
import type { PaneType } from "@/types/pane";

const BLOCKS: { type: PaneType; label: string }[] = [
  { type: "link", label: "Link" },
  { type: "copy", label: "Copy" },
  { type: "photo", label: "Photo" },
  { type: "text", label: "Text" },
];

export function StudioWorkspace() {
  const { page, reorderBlock, recordTap, addBlock } = usePaneStore();
  const { announce } = useToast();
  const [selected, setSelected] = useState<"hero" | string | null>(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [viewport, setViewport] = useState<"mobile" | "desktop">("desktop");
  const compact = useMediaQuery("(max-width: 959px)");

  function add(type: PaneType) {
    const result = addBlock(type);
    if (!result.ok) {
      announce("Free pages hold 8 blocks. Upgrade for more.");
      return;
    }
    setCustomizeOpen(false);
    setSelected(result.id);
  }

  const inspectorOpen = selected !== null;
  const showDesktopInspector = !compact && inspectorOpen;
  const showDesktopCustomize = !compact && !inspectorOpen;
  const showMobileInspector = compact && inspectorOpen;
  const showMobileCustomize = compact && customizeOpen && !inspectorOpen;

  return (
    <div className="studio-body">
      <div className="studio-stage">
        <div className="studio-toolbar">
          <div className="viewport-toggle" role="group" aria-label="Preview size">
            <button
              type="button"
              className={viewport === "mobile" ? "is-on" : ""}
              aria-pressed={viewport === "mobile"}
              onClick={() => setViewport("mobile")}
            >
              Mobile
            </button>
            <button
              type="button"
              className={viewport === "desktop" ? "is-on" : ""}
              aria-pressed={viewport === "desktop"}
              onClick={() => setViewport("desktop")}
            >
              Desktop
            </button>
          </div>
          <div className="block-add" role="group" aria-label="Add block">
            {BLOCKS.map((b) => (
              <button
                key={b.type}
                type="button"
                className="chip"
                onClick={() => add(b.type)}
              >
                {b.label}
              </button>
            ))}
          </div>
          {compact ? (
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setSelected(null);
                setCustomizeOpen(true);
              }}
            >
              Customize
            </button>
          ) : null}
        </div>
        <div className="studio-preview" data-viewport={viewport} id="content">
          <PageDocument
            page={page}
            mode="edit"
            selected={selected}
            onSelectHero={() => {
              setCustomizeOpen(false);
              setSelected("hero");
            }}
            onSelectBlock={(id) => {
              setCustomizeOpen(false);
              setSelected(id);
            }}
            onTap={recordTap}
            onReorder={reorderBlock}
          />
        </div>
      </div>

      {showDesktopCustomize ? <StudioCustomize /> : null}
      {showDesktopInspector && selected ? (
        <StudioInspector
          selected={selected}
          asSheet={false}
          onClose={() => setSelected(null)}
        />
      ) : null}
      {showMobileInspector && selected ? (
        <StudioInspector
          selected={selected}
          asSheet
          onClose={() => setSelected(null)}
        />
      ) : null}
      {showMobileCustomize ? (
        <div className="sheet-root inspector-sheet">
          <button
            type="button"
            className="sheet-backdrop"
            aria-label="Close customize"
            onClick={() => setCustomizeOpen(false)}
          />
          <div className="sheet-panel inspector-drawer">
            <StudioCustomize
              asSheet
              onClose={() => setCustomizeOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
