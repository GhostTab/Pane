"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/canvas", label: "Canvas", hint: "Edit your grid" },
  { href: "/inbox", label: "Inbox", hint: "Guestbook & stats" },
  { href: "/settings", label: "Share", hint: "Link & settings" },
] as const;

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="app-nav" aria-label="App">
      {ITEMS.map((item) => {
        const current = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={current ? "app-nav-link is-current" : "app-nav-link"}
            aria-current={current ? "page" : undefined}
          >
            <span className="app-nav-label">{item.label}</span>
            <span className="sr-only">{item.hint}</span>
          </Link>
        );
      })}
    </nav>
  );
}
