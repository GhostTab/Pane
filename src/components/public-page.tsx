"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { GuestbookForm } from "@/components/guestbook-form";
import { PageDocument } from "@/components/page-document";
import { useToast } from "@/components/toast";
import { usePaneStore } from "@/context/pane-store";
import { SHOWCASE_PAGES } from "@/lib/showcase";
import type { PanePage } from "@/types/pane";

export function PublicPage({ username }: { username: string }) {
  const store = usePaneStore();
  const { announce } = useToast();
  const [guestOpen, setGuestOpen] = useState(false);
  const viewed = useRef(false);

  const isLocal = store.page.username === username;
  const isOwner = isLocal && store.claimed;
  const showcase = SHOWCASE_PAGES[username];
  const page: PanePage | null = isLocal
    ? store.page
    : showcase
      ? showcase
      : null;

  const visible = Boolean(
    page && (isLocal || showcase || page.published),
  );

  useEffect(() => {
    if (!page || viewed.current || !isLocal) return;
    viewed.current = true;
    store.bumpViews();
  }, [page, isLocal, store]);

  if (!page || !visible) {
    return (
      <div className="empty-profile">
        <h1>This page isn’t live.</h1>
        <p>
          @{username} hasn’t published a Pane yet. Start yours in the studio.
        </p>
        <Link href="/studio" className="btn-primary">
          Open studio
        </Link>
      </div>
    );
  }

  const stamps = page.stamps.filter((s) => s.status === "approved");

  return (
    <div className="public-site" data-theme={page.themeId}>
      {isLocal && !page.published ? (
        <p className="owner-banner" role="status">
          Only you can see this. Publish it from Studio.
        </p>
      ) : null}

      <main id="content">
        <PageDocument
          page={page}
          mode="public"
          onTap={(id) => {
            if (isLocal) store.recordTap(id);
          }}
        />

        {stamps.length > 0 ? (
          <ul className="stamp-row" aria-label="Guestbook">
            {stamps.map((s) => (
              <li key={s.id} className="stamp">
                <span aria-hidden="true">{s.sticker}</span>
                <span>
                  {s.from}
                  {s.note ? ` — ${s.note}` : ""}
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="public-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={() => setGuestOpen(true)}
          >
            Leave a sticker
          </button>
        </div>
      </main>

      <footer className="public-foot">
        <Link href="/">Made with Pane</Link>
        {isOwner ? (
          <Link href="/studio">Edit page</Link>
        ) : null}
      </footer>

      <GuestbookForm
        open={guestOpen}
        onClose={() => setGuestOpen(false)}
        onSubmit={(input) => {
          if (isLocal) {
            store.addStamp(input);
            announce("Sticker sent. Approve it in Inbox.");
          } else {
            announce("Showcase pages don’t save stamps. Build yours in Studio.");
          }
        }}
      />
    </div>
  );
}
