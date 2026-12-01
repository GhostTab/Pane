const RESERVED = new Set([
  "canvas",
  "studio",
  "share",
  "inbox",
  "settings",
  "api",
  "login",
  "signup",
  "pricing",
  "admin",
  "pane",
  "app",
  "static",
  "icons",
]);

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase().replace(/^@/, "").replace(/\s+/g, "");
}

export function usernameError(raw: string): string | null {
  const value = normalizeUsername(raw);
  if (value.length < 3) {
    return "Use at least 3 characters. Try adding a number or nickname.";
  }
  if (value.length > 20) {
    return "Keep it to 20 characters so it fits in a bio.";
  }
  if (!/^[a-z0-9_]+$/.test(value)) {
    return "Letters, numbers, and underscores only.";
  }
  if (RESERVED.has(value)) {
    return `“@${value}” is reserved. Try @${value}_card.`;
  }
  return null;
}

export function suggestUsername(raw: string): string {
  const base = normalizeUsername(raw).replace(/[^a-z0-9_]/g, "") || "pane";
  const clipped = base.slice(0, 16);
  return `${clipped}${Math.floor(10 + Math.random() * 89)}`;
}
