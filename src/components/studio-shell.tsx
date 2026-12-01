"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { SaveAction } from "@/components/save-action";
import { usePaneStore } from "@/context/pane-store";
import { useToast } from "@/components/toast";
import { copyText } from "@/lib/copy-text";

export function StudioShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { page, claimed, setPublished } = usePaneStore();
  const { announce } = useToast();
  const livePath = `/${page.username}`;
  const onPage = pathname === "/studio";

  return (
    <div className="studio">
      <header className="studio-bar">
        <Link href="/" className="brand-mark">
          Pane
        </Link>
        <nav className="studio-nav" aria-label="Studio">
          <Link href="/studio" aria-current={onPage ? "page" : undefined}>
            Page
          </Link>
          <Link
            href="/studio/inbox"
            aria-current={pathname === "/studio/inbox" ? "page" : undefined}
          >
            Inbox
          </Link>
          <Link
            href="/studio/share"
            aria-current={pathname === "/studio/share" ? "page" : undefined}
          >
            Share
          </Link>
        </nav>
        <div className="studio-bar-actions">
          <SaveAction />
          <button
            type="button"
            className="btn-ghost"
            onClick={async () => {
              const abs =
                typeof window !== "undefined"
                  ? `${window.location.origin}${livePath}`
                  : livePath;
              const ok = await copyText(abs);
              announce(ok ? "Link copied." : "Copy failed.");
            }}
          >
            Copy link
          </button>
          {claimed && page.published ? (
            <Link className="btn-ghost" href={livePath}>
              View live
            </Link>
          ) : (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setPublished(true);
                announce(
                  claimed
                    ? "Published."
                    : "Published on this device. Set a username to share.",
                );
              }}
            >
              Publish
            </button>
          )}
        </div>
      </header>
      <div className="studio-main">{children}</div>
    </div>
  );
}
