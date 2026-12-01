"use client";

import Link from "next/link";
import { useState } from "react";

export function BrandMark({ href = "/" }: { href?: string }) {
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);

  return (
    <>
      <Link
        href={href}
        className="brand-mark"
        translate="no"
        onContextMenu={(e) => {
          e.preventDefault();
          setMenu({ x: e.clientX, y: e.clientY });
        }}
      >
        Pane
      </Link>
      {menu ? (
        <div
          className="brand-menu"
          style={{ left: menu.x, top: menu.y }}
          role="menu"
        >
          <a
            role="menuitem"
            href="/icons/icon-512.png"
            download
            onClick={() => setMenu(null)}
          >
            Download icon
          </a>
          <button type="button" role="menuitem" onClick={() => setMenu(null)}>
            Close
          </button>
        </div>
      ) : null}
    </>
  );
}
