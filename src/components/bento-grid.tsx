"use client";

import { PaneTile } from "@/components/pane-tile";
import { sortedBlocks } from "@/lib/page-model";
import type { PaneBlock } from "@/types/pane";

export function BentoGrid({
  blocks,
  mode,
  selectedId,
  onSelect,
  onTap,
  onReorder,
}: {
  blocks: PaneBlock[];
  mode: "edit" | "public";
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  onTap?: (id: string) => void;
  onReorder?: (fromId: string, toId: string) => void;
}) {
  const list = sortedBlocks(blocks);

  if (list.length === 0) {
    return (
      <p className="bento-empty">
        {mode === "edit"
          ? "Add a block to start the grid."
          : "Nothing here yet."}
      </p>
    );
  }

  return (
    <div className="bento">
      {list.map((block) => (
        <div
          key={block.id}
          className={`bento-slot tile-${block.size}`}
          onDragOver={
            mode === "edit"
              ? (e) => {
                  e.preventDefault();
                }
              : undefined
          }
          onDrop={
            mode === "edit"
              ? (e) => {
                  e.preventDefault();
                  const from = e.dataTransfer.getData("text/pane-id");
                  if (from && onReorder) onReorder(from, block.id);
                }
              : undefined
          }
        >
          <PaneTile
            pane={block}
            mode={mode}
            selected={selectedId === block.id}
            draggable={mode === "edit"}
            onSelect={() => onSelect?.(block.id)}
            onTap={() => onTap?.(block.id)}
            onDragStart={
              mode === "edit"
                ? (e) => {
                    e.dataTransfer.setData("text/pane-id", block.id);
                    e.dataTransfer.effectAllowed = "move";
                  }
                : undefined
            }
          />
        </div>
      ))}
    </div>
  );
}
