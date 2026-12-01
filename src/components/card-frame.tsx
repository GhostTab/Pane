"use client";

import type { ThemeId } from "@/types/pane";

export function CardFrame({
  themeId,
  username,
  children,
  footer,
}: {
  themeId: ThemeId;
  username: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="card-frame" data-theme={themeId}>
      <p className="card-handle" translate="no">
        @{username}
      </p>
      {children}
      {footer}
    </div>
  );
}
