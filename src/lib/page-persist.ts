import { STORAGE_KEYS, readJson, writeJson } from "@/lib/storage";
import type { PanePage } from "@/types/pane";

const DB = "pane";
const KV = "kv";
const MEDIA = "media";
const PAGE_KEY = "page";
export const BG_MEDIA_KEY = "background";
export const AVATAR_MEDIA_KEY = "avatar";

export function blockPhotoKey(id: string): string {
  return `block:${id}:photo`;
}

export function blockPreviewKey(id: string): string {
  return `block:${id}:preview`;
}

export function isEphemeralUrl(url: string | undefined): boolean {
  if (!url) return false;
  return url.startsWith("blob:") || url.startsWith("data:");
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !window.indexedDB) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    const req = window.indexedDB.open(DB, 2);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(KV)) db.createObjectStore(KV);
      if (!db.objectStoreNames.contains(MEDIA)) db.createObjectStore(MEDIA);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

export async function readPageRecord(): Promise<unknown | null> {
  const db = await openDb();
  if (!db) return readJson<unknown>(STORAGE_KEYS.page, null);
  return new Promise((resolve) => {
    const tx = db.transaction(KV, "readonly");
    const req = tx.objectStore(KV).get(PAGE_KEY);
    req.onsuccess = () => {
      resolve(req.result ?? readJson<unknown>(STORAGE_KEYS.page, null));
    };
    req.onerror = () => {
      resolve(readJson<unknown>(STORAGE_KEYS.page, null));
    };
  });
}

function keepUrl(url: string | undefined): string {
  if (!url || isEphemeralUrl(url)) return "";
  return url;
}

function serializablePage(page: PanePage): PanePage {
  const bg = page.appearance?.backgroundUrl ?? "";
  return {
    ...page,
    profile: {
      ...page.profile,
      avatarUrl: keepUrl(page.profile?.avatarUrl),
    },
    appearance: {
      ...page.appearance,
      backgroundUrl: keepUrl(bg),
      backgroundStored:
        Boolean(page.appearance?.backgroundStored) || isEphemeralUrl(bg),
    },
    blocks: page.blocks.map((block) => {
      if (block.type === "photo") {
        return { ...block, imageUrl: keepUrl(block.imageUrl) };
      }
      if (block.type === "link") {
        return { ...block, previewImage: keepUrl(block.previewImage) };
      }
      return block;
    }),
  };
}

async function persistIfBlob(key: string, url: string | undefined): Promise<void> {
  if (!isEphemeralUrl(url) || !url) return;
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    if (blob.size > 0) await writeMedia(key, blob);
  } catch {
    /* blob already revoked */
  }
}

export async function persistPageMedia(page: PanePage): Promise<void> {
  await persistIfBlob(BG_MEDIA_KEY, page.appearance?.backgroundUrl);
  await persistIfBlob(AVATAR_MEDIA_KEY, page.profile?.avatarUrl);
  await Promise.all(
    page.blocks.map(async (block) => {
      if (block.type === "photo") {
        await persistIfBlob(blockPhotoKey(block.id), block.imageUrl);
      }
      if (block.type === "link") {
        await persistIfBlob(blockPreviewKey(block.id), block.previewImage);
      }
    }),
  );
}

export async function hydratePageMedia(page: PanePage): Promise<PanePage> {
  const appearance = { ...page.appearance };
  const profile = { ...page.profile };

  const bgBlob = await readMedia(BG_MEDIA_KEY);
  if (bgBlob && (!appearance.backgroundUrl || isEphemeralUrl(appearance.backgroundUrl))) {
    appearance.backgroundUrl = URL.createObjectURL(bgBlob);
  } else if (isEphemeralUrl(appearance.backgroundUrl)) {
    appearance.backgroundUrl = "";
  }

  const avatarBlob = await readMedia(AVATAR_MEDIA_KEY);
  if (avatarBlob && (!profile.avatarUrl || isEphemeralUrl(profile.avatarUrl))) {
    profile.avatarUrl = URL.createObjectURL(avatarBlob);
  } else if (isEphemeralUrl(profile.avatarUrl)) {
    profile.avatarUrl = "";
  }

  const blocks = await Promise.all(
    page.blocks.map(async (block) => {
      if (block.type === "photo") {
        const blob = await readMedia(blockPhotoKey(block.id));
        if (blob) return { ...block, imageUrl: URL.createObjectURL(blob) };
        if (isEphemeralUrl(block.imageUrl)) return { ...block, imageUrl: "" };
      }
      if (block.type === "link") {
        const blob = await readMedia(blockPreviewKey(block.id));
        if (blob) return { ...block, previewImage: URL.createObjectURL(blob) };
        if (isEphemeralUrl(block.previewImage)) {
          return { ...block, previewImage: "" };
        }
      }
      return block;
    }),
  );

  return { ...page, appearance, profile, blocks };
}

export async function writePageRecord(page: PanePage): Promise<boolean> {
  const toStore = serializablePage(page);
  const ls = writeJson(STORAGE_KEYS.page, toStore);
  const db = await openDb();
  if (!db) return ls;
  const idb = await new Promise<boolean>((resolve) => {
    try {
      const tx = db.transaction(KV, "readwrite");
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
      tx.objectStore(KV).put(toStore, PAGE_KEY);
    } catch {
      resolve(false);
    }
  });
  return ls || idb;
}

export async function writeMedia(key: string, blob: Blob): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(MEDIA, "readwrite");
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
      tx.objectStore(MEDIA).put(blob, key);
    } catch {
      resolve(false);
    }
  });
}

export async function readMedia(key: string): Promise<Blob | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(MEDIA, "readonly");
      const req = tx.objectStore(MEDIA).get(key);
      req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function deleteMedia(key: string): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(MEDIA, "readwrite");
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.objectStore(MEDIA).delete(key);
    } catch {
      resolve();
    }
  });
}
