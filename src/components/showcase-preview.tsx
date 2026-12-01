import Link from "next/link";

import { SHOWCASE_ORDER, SHOWCASE_PAGES } from "@/lib/showcase";
import { ALL_THEMES } from "@/types/pane";

export function ShowcasePreview() {
  return (
    <ul className="showcase">
      {SHOWCASE_ORDER.map((id) => {
        const page = SHOWCASE_PAGES[id];
        const theme = ALL_THEMES.find((t) => t.id === page.themeId);
        const status = page.profile.status ?? "";
        return (
          <li key={id}>
            <Link href={`/${id}`} className="showcase-card">
              <strong translate="no">@{page.username}</strong>
              <span className="showcase-theme">
                {theme?.name}
                {status ? ` · ${status}` : ""}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
