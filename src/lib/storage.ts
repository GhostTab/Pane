export const STORAGE_KEYS = {
  card: "pane.card.v1",
  page: "pane.page.v2",
  pro: "pane.pro.v1",
  claimed: "pane.claimed.v1",
  reserved: "pane.reserved.v1",
  waitlist: "pane.waitlist.v1",
} as const;

export function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
