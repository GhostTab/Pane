"use client";

import { BentoGrid } from "@/components/bento-grid";
import { PageHero } from "@/components/page-hero";
import { cssUrl } from "@/lib/media";
import { DEFAULT_APPEARANCE, type PanePage } from "@/types/pane";

export function PageDocument({
  page,
  mode,
  selected,
  onSelectHero,
  onSelectBlock,
  onTap,
  onReorder,
}: {
  page: PanePage;
  mode: "edit" | "public";
  selected?: "hero" | string | null;
  onSelectHero?: () => void;
  onSelectBlock?: (id: string) => void;
  onTap?: (id: string) => void;
  onReorder?: (fromId: string, toId: string) => void;
}) {
  const a = page.appearance ?? DEFAULT_APPEARANCE;
  const photo = a.backgroundUrl?.trim() ?? "";
  const pos = a.backgroundPosition || "center";
  const size = a.backgroundSize || "cover";

  return (
    <article
      className={photo ? "page-doc has-page-bg" : "page-doc"}
      data-theme={page.themeId}
      data-type={a?.typeScale ?? "md"}
      data-radius={a?.blockRadius ?? "sharp"}
      data-gap={a?.gridGap ?? "regular"}
    >
      {photo ? (
        <div
          className="page-bg"
          aria-hidden="true"
          data-pos={pos}
          data-size={size}
          style={{ backgroundImage: cssUrl(photo) }}
        />
      ) : null}
      {photo && a.overlay ? (
        <span
          className="page-overlay"
          aria-hidden="true"
          style={{ opacity: (a.overlayOpacity ?? 45) / 100 }}
        />
      ) : null}
      <div className="page-doc-inner">
        <PageHero
          profile={page.profile}
          username={page.username}
          editable={mode === "edit"}
          selected={selected === "hero"}
          onSelect={onSelectHero}
        />
        <BentoGrid
          blocks={page.blocks}
          mode={mode}
          selectedId={typeof selected === "string" ? selected : null}
          onSelect={onSelectBlock}
          onTap={onTap}
          onReorder={onReorder}
        />
      </div>
    </article>
  );
}
