"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";

import { createId } from "@/lib/ids";
import {
  createStarterPage,
  migratePage,
  reindex,
  sortedBlocks,
} from "@/lib/page-model";
import {
  hydratePageMedia,
  persistPageMedia,
  readPageRecord,
  writePageRecord,
} from "@/lib/page-persist";
import { SHOWCASE_PAGES } from "@/lib/showcase";
import { STORAGE_KEYS, readJson, writeJson } from "@/lib/storage";
import { normalizeUsername, usernameError } from "@/lib/username";
import {
  ALL_THEMES,
  FREE_PANE_LIMIT,
  THEME_ALIASES,
  type GuestbookStamp,
  type PageAppearance,
  type PageProfile,
  type PaneBlock,
  type PanePage,
  type PaneSize,
  type PaneType,
  type ThemeId,
  type Visibility,
} from "@/types/pane";

type WaitlistEntry = { username: string; email: string; at: string };

type Persist = {
  page: PanePage;
  isPro: boolean;
  claimed: boolean;
  reserved: string[];
  waitlist: WaitlistEntry[];
};

type Store = {
  ready: boolean;
  page: PanePage;
  isPro: boolean;
  claimed: boolean;
  reserved: string[];
  waitlist: WaitlistEntry[];
  setTheme: (id: ThemeId) => { ok: true } | { ok: false; reason: "pro" };
  setUsername: (raw: string) => { ok: true } | { ok: false; reason: string };
  updateProfile: (patch: Partial<PageProfile>) => void;
  updateAppearance: (patch: Partial<PageAppearance>) => void;
  setPublished: (published: boolean) => void;
  setVisibility: (visibility: Visibility) => void;
  updateBlock: (id: string, patch: Partial<PaneBlock>) => void;
  addBlock: (type: PaneType) =>
    | { ok: true; id: string }
    | { ok: false; reason: "limit" };
  removeBlock: (id: string) => void;
  moveBlock: (id: string, dir: -1 | 1) => void;
  reorderBlock: (fromId: string, toId: string) => void;
  cycleSize: (id: string) => void;
  recordTap: (paneId: string) => void;
  bumpViews: () => void;
  addStamp: (stamp: Omit<GuestbookStamp, "id" | "createdAt" | "status">) => void;
  setStampStatus: (id: string, status: GuestbookStamp["status"]) => void;
  claim: (username: string) => { ok: true } | { ok: false; reason: string };
  unlockPro: (kind: "monthly" | "lifetime" | "early") => void;
  reserveHandle: (
    username: string,
    email: string,
  ) => { ok: true } | { ok: false; reason: string };
  isHandleTaken: (username: string) => boolean;
  savePage: () => Promise<{ ok: true } | { ok: false; reason: string }>;
};

const PaneStore = createContext<Store | null>(null);
const SIZES: PaneSize[] = ["1x1", "2x1", "2x2"];
const EVENT = "pane-store";

const EMPTY: Persist = {
  page: createStarterPage(),
  isPro: false,
  claimed: false,
  reserved: [],
  waitlist: [],
};

let cache: Persist | null = null;
let mutated = false;

function loadPersist(): Persist {
  const raw =
    readJson<unknown>(STORAGE_KEYS.page, null) ??
    readJson<unknown>(STORAGE_KEYS.card, null);
  return {
    page: migratePage(raw),
    isPro: readJson(STORAGE_KEYS.pro, false),
    claimed: readJson(STORAGE_KEYS.claimed, false),
    reserved: readJson(STORAGE_KEYS.reserved, []),
    waitlist: readJson(STORAGE_KEYS.waitlist, []),
  };
}

function getSnapshot(): Persist {
  if (typeof window === "undefined") return EMPTY;
  if (!cache) cache = loadPersist();
  return cache;
}

function getServerSnapshot(): Persist {
  return EMPTY;
}

function subscribe(onStoreChange: () => void) {
  const handler = () => onStoreChange();
  window.addEventListener(EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

async function persistSnapshot(next: Persist): Promise<boolean> {
  writeJson(STORAGE_KEYS.pro, next.isPro);
  writeJson(STORAGE_KEYS.claimed, next.claimed);
  writeJson(STORAGE_KEYS.reserved, next.reserved);
  writeJson(STORAGE_KEYS.waitlist, next.waitlist);
  await persistPageMedia(next.page);
  return writePageRecord(next.page);
}

function commit(next: Persist) {
  mutated = true;
  cache = next;
  writeJson(STORAGE_KEYS.pro, next.isPro);
  writeJson(STORAGE_KEYS.claimed, next.claimed);
  writeJson(STORAGE_KEYS.reserved, next.reserved);
  writeJson(STORAGE_KEYS.waitlist, next.waitlist);
  void writePageRecord(next.page);
  window.dispatchEvent(new Event(EVENT));
}

function blankBlock(type: PaneType): PaneBlock {
  const id = createId(type.slice(0, 3));
  if (type === "link") {
    return {
      id,
      type,
      size: "2x1",
      order: 99,
      label: "Link",
      url: "",
      source: "",
    };
  }
  if (type === "copy") {
    return {
      id,
      type,
      size: "1x1",
      order: 99,
      label: "GCash",
      value: "",
      kind: "gcash",
    };
  }
  if (type === "photo") {
    return {
      id,
      type,
      size: "1x1",
      order: 99,
      imageUrl: "",
      alt: "Photo",
      caption: "",
    };
  }
  return { id, type: "text", size: "2x1", order: 99, heading: "", body: "" };
}

export function PaneProvider({ children }: { children: React.ReactNode }) {
  const persist = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const ready = typeof window !== "undefined";

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const raw = await readPageRecord();
      if (cancelled || raw == null || mutated) return;
      let page = migratePage(raw);
      page = await hydratePageMedia(page);
      if (cancelled || mutated) return;
      const current = getSnapshot();
      cache = { ...current, page };
      window.dispatchEvent(new Event(EVENT));
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const patch = useCallback((updater: (current: Persist) => Persist) => {
    commit(updater(getSnapshot()));
  }, []);

  const isHandleTaken = useCallback(
    (username: string) => {
      const value = normalizeUsername(username);
      if (SHOWCASE_PAGES[value] && value !== persist.page.username) return true;
      if (persist.reserved.includes(value) && value !== persist.page.username) {
        return true;
      }
      return false;
    },
    [persist.page.username, persist.reserved],
  );

  const setTheme = useCallback(
    (id: ThemeId) => {
      const resolved = THEME_ALIASES[id] ?? id;
      const def = ALL_THEMES.find((t) => t.id === resolved);
      if (def?.tier === "pro" && !persist.isPro) {
        return { ok: false as const, reason: "pro" as const };
      }
      patch((c) => ({ ...c, page: { ...c.page, themeId: resolved } }));
      return { ok: true as const };
    },
    [patch, persist.isPro],
  );

  const setUsername = useCallback(
    (raw: string) => {
      const value = normalizeUsername(raw);
      const err = usernameError(value);
      if (err) return { ok: false as const, reason: err };
      if (isHandleTaken(value)) {
        return {
          ok: false as const,
          reason: `“@${value}” is taken. Try @${value}${Math.floor(Math.random() * 90 + 10)}.`,
        };
      }
      patch((c) => ({ ...c, page: { ...c.page, username: value } }));
      return { ok: true as const };
    },
    [isHandleTaken, patch],
  );

  const updateProfile = useCallback(
    (next: Partial<PageProfile>) => {
      patch((c) => ({
        ...c,
        page: { ...c.page, profile: { ...c.page.profile, ...next } },
      }));
    },
    [patch],
  );

  const updateAppearance = useCallback(
    (next: Partial<PageAppearance>) => {
      patch((c) => ({
        ...c,
        page: {
          ...c.page,
          appearance: { ...c.page.appearance, ...next },
        },
      }));
    },
    [patch],
  );

  const setPublished = useCallback(
    (published: boolean) => {
      patch((c) => ({ ...c, page: { ...c.page, published } }));
    },
    [patch],
  );

  const setVisibility = useCallback(
    (visibility: Visibility) => {
      patch((c) => ({ ...c, page: { ...c.page, visibility } }));
    },
    [patch],
  );

  const updateBlock = useCallback(
    (id: string, patchBlock: Partial<PaneBlock>) => {
      patch((c) => ({
        ...c,
        page: {
          ...c.page,
          blocks: c.page.blocks.map((p) =>
            p.id === id ? ({ ...p, ...patchBlock } as PaneBlock) : p,
          ),
        },
      }));
    },
    [patch],
  );

  const addBlock = useCallback(
    (type: PaneType) => {
      const current = getSnapshot();
      if (!current.isPro && current.page.blocks.length >= FREE_PANE_LIMIT) {
        return { ok: false as const, reason: "limit" as const };
      }
      const block = blankBlock(type);
      patch((c) => {
        if (!c.isPro && c.page.blocks.length >= FREE_PANE_LIMIT) return c;
        return {
          ...c,
          page: { ...c.page, blocks: reindex([...c.page.blocks, block]) },
        };
      });
      return { ok: true as const, id: block.id };
    },
    [patch],
  );

  const removeBlock = useCallback(
    (id: string) => {
      patch((c) => ({
        ...c,
        page: {
          ...c.page,
          blocks: reindex(c.page.blocks.filter((p) => p.id !== id)),
        },
      }));
    },
    [patch],
  );

  const moveBlock = useCallback(
    (id: string, dir: -1 | 1) => {
      patch((c) => {
        const list = sortedBlocks(c.page.blocks);
        const i = list.findIndex((p) => p.id === id);
        const j = i + dir;
        if (i < 0 || j < 0 || j >= list.length) return c;
        const next = [...list];
        const [item] = next.splice(i, 1);
        next.splice(j, 0, item);
        return { ...c, page: { ...c.page, blocks: reindex(next) } };
      });
    },
    [patch],
  );

  const reorderBlock = useCallback(
    (fromId: string, toId: string) => {
      if (fromId === toId) return;
      patch((c) => {
        const list = sortedBlocks(c.page.blocks);
        const i = list.findIndex((p) => p.id === fromId);
        const j = list.findIndex((p) => p.id === toId);
        if (i < 0 || j < 0) return c;
        const next = [...list];
        const [item] = next.splice(i, 1);
        next.splice(j, 0, item);
        return { ...c, page: { ...c.page, blocks: reindex(next) } };
      });
    },
    [patch],
  );

  const cycleSize = useCallback(
    (id: string) => {
      patch((c) => ({
        ...c,
        page: {
          ...c.page,
          blocks: c.page.blocks.map((p) => {
            if (p.id !== id) return p;
            const idx = SIZES.indexOf(p.size);
            return { ...p, size: SIZES[(idx + 1) % SIZES.length] };
          }),
        },
      }));
    },
    [patch],
  );

  const recordTap = useCallback(
    (paneId: string) => {
      patch((c) => ({
        ...c,
        page: {
          ...c.page,
          taps: { ...c.page.taps, [paneId]: (c.page.taps[paneId] ?? 0) + 1 },
        },
      }));
    },
    [patch],
  );

  const bumpViews = useCallback(() => {
    patch((c) => ({ ...c, page: { ...c.page, views: c.page.views + 1 } }));
  }, [patch]);

  const addStamp = useCallback(
    (stamp: Omit<GuestbookStamp, "id" | "createdAt" | "status">) => {
      const next: GuestbookStamp = {
        ...stamp,
        id: createId("st"),
        createdAt: new Date().toISOString(),
        status: "pending",
      };
      patch((c) => ({
        ...c,
        page: { ...c.page, stamps: [next, ...c.page.stamps] },
      }));
    },
    [patch],
  );

  const setStampStatus = useCallback(
    (id: string, status: GuestbookStamp["status"]) => {
      patch((c) => ({
        ...c,
        page: {
          ...c.page,
          stamps: c.page.stamps.map((s) => (s.id === id ? { ...s, status } : s)),
        },
      }));
    },
    [patch],
  );

  const claim = useCallback(
    (username: string) => {
      const result = setUsername(username);
      if (!result.ok) return result;
      const value = normalizeUsername(username);
      patch((c) => ({
        ...c,
        claimed: true,
        page: { ...c.page, published: true },
        reserved: c.reserved.includes(value)
          ? c.reserved
          : [...c.reserved, value],
      }));
      return { ok: true as const };
    },
    [patch, setUsername],
  );

  const unlockPro = useCallback(
    (kind: "monthly" | "lifetime" | "early") => {
      void kind;
      patch((c) => ({ ...c, isPro: true }));
    },
    [patch],
  );

  const savePage = useCallback(async () => {
    const ok = await persistSnapshot(getSnapshot());
    if (!ok) {
      return {
        ok: false as const,
        reason:
          "Couldn’t save this page. Remove a large image and try again.",
      };
    }
    return { ok: true as const };
  }, []);

  const reserveHandle = useCallback(
    (username: string, email: string) => {
      const value = normalizeUsername(username);
      const err = usernameError(value);
      if (err) return { ok: false as const, reason: err };
      if (isHandleTaken(value)) {
        return { ok: false as const, reason: `“@${value}” is already reserved.` };
      }
      const trimmed = email.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return {
          ok: false as const,
          reason: "Enter an email we can reach you at.",
        };
      }
      patch((c) => ({
        ...c,
        reserved: [...c.reserved, value],
        waitlist: [
          ...c.waitlist,
          { username: value, email: trimmed, at: new Date().toISOString() },
        ],
      }));
      return { ok: true as const };
    },
    [isHandleTaken, patch],
  );

  const value = useMemo<Store>(
    () => ({
      ready,
      page: persist.page,
      isPro: persist.isPro,
      claimed: persist.claimed,
      reserved: persist.reserved,
      waitlist: persist.waitlist,
      setTheme,
      setUsername,
      updateProfile,
      updateAppearance,
      setPublished,
      setVisibility,
      updateBlock,
      addBlock,
      removeBlock,
      moveBlock,
      reorderBlock,
      cycleSize,
      recordTap,
      bumpViews,
      addStamp,
      setStampStatus,
      claim,
      unlockPro,
      reserveHandle,
      isHandleTaken,
      savePage,
    }),
    [
      addBlock,
      addStamp,
      bumpViews,
      claim,
      cycleSize,
      isHandleTaken,
      moveBlock,
      persist.claimed,
      persist.isPro,
      persist.page,
      persist.reserved,
      persist.waitlist,
      ready,
      recordTap,
      removeBlock,
      reorderBlock,
      reserveHandle,
      savePage,
      setPublished,
      setStampStatus,
      setTheme,
      setUsername,
      setVisibility,
      unlockPro,
      updateBlock,
      updateAppearance,
      updateProfile,
    ],
  );

  return <PaneStore.Provider value={value}>{children}</PaneStore.Provider>;
}

export function usePaneStore() {
  const ctx = useContext(PaneStore);
  if (!ctx) throw new Error("usePaneStore must be used within PaneProvider");
  return ctx;
}
