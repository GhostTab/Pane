import {
  ALL_THEMES,
  DEFAULT_APPEARANCE,
  THEME_ALIASES,
  type GuestbookStamp,
  type PageAppearance,
  type PageProfile,
  type PaneBlock,
  type PanePage,
  type PaneType,
  type ThemeId,
} from "@/types/pane";

export function emptyProfile(displayName = "Your name"): PageProfile {
  return {
    displayName,
    bio: "A short introduction.",
    status: "Building my Pane",
    location: "",
    avatarUrl: "",
    ctaLabel: "",
    ctaUrl: "",
    socials: [],
  };
}

export function starterBlocks(): PaneBlock[] {
  return [
    {
      id: "starter-copy",
      type: "copy",
      size: "1x1",
      order: 0,
      kind: "gcash",
      label: "GCash",
      value: "09XX XXX XXXX",
    },
    {
      id: "starter-link",
      type: "link",
      size: "1x1",
      order: 1,
      label: "Website",
      url: "https://pane.me",
      source: "pane.me",
    },
    {
      id: "starter-text",
      type: "text",
      size: "2x1",
      order: 2,
      heading: "Now",
      body: "Add a note, a rate card, or what you’re into right now.",
    },
  ];
}

export function createStarterPage(): PanePage {
  return {
    username: "you",
    profile: emptyProfile(),
    themeId: "minimal",
    appearance: { ...DEFAULT_APPEARANCE },
    published: false,
    visibility: "public",
    blocks: starterBlocks(),
    stamps: [],
    views: 0,
    taps: {},
  };
}

export function sortedBlocks(blocks: PaneBlock[]): PaneBlock[] {
  return [...blocks].sort((a, b) => a.order - b.order);
}

export function reindex(blocks: PaneBlock[]): PaneBlock[] {
  return sortedBlocks(blocks).map((block, order) => ({ ...block, order }));
}

export function contentBlocks(blocks: PaneBlock[]): PaneBlock[] {
  return reindex(blocks.filter((b) => b.type !== ("profile_header" as PaneType)));
}

type LegacyHeader = {
  type: "profile_header";
  displayName?: string;
  bio?: string;
  status?: string;
  avatarUrl?: string;
};

type LegacyShape = Partial<PanePage> & {
  displayName?: string;
  panes?: Array<PaneBlock | LegacyHeader>;
};

export function migratePage(raw: unknown): PanePage {
  const base = createStarterPage();
  if (!raw || typeof raw !== "object") return base;
  const c = raw as LegacyShape;

  const panes = Array.isArray(c.panes) ? c.panes : [];
  const header = panes.find(
    (p): p is LegacyHeader => (p as LegacyHeader).type === "profile_header",
  );
  const fromPanes = panes.filter(
    (p): p is PaneBlock => (p as LegacyHeader).type !== "profile_header",
  );
  const blocks = Array.isArray(c.blocks) ? c.blocks : fromPanes;

  const profile: PageProfile = {
    ...emptyProfile(),
    ...(c.profile ?? {}),
    displayName:
      c.profile?.displayName ||
      header?.displayName ||
      c.displayName ||
      base.profile.displayName,
    bio: c.profile?.bio ?? header?.bio ?? base.profile.bio,
    status: c.profile?.status ?? header?.status ?? base.profile.status,
    avatarUrl: c.profile?.avatarUrl ?? header?.avatarUrl ?? "",
    socials: Array.isArray(c.profile?.socials) ? c.profile.socials : [],
  };

  const rawTheme = String(c.themeId ?? base.themeId);
  const mapped = (THEME_ALIASES[rawTheme] ?? rawTheme) as ThemeId;
  const themeId = ALL_THEMES.some((t) => t.id === mapped) ? mapped : base.themeId;
  const appearance: PageAppearance = {
    ...DEFAULT_APPEARANCE,
    ...(typeof c.appearance === "object" && c.appearance ? c.appearance : {}),
  };

  return {
    username: typeof c.username === "string" ? c.username : base.username,
    profile,
    themeId,
    appearance,
    published: Boolean(c.published),
    visibility: c.visibility === "unlisted" ? "unlisted" : "public",
    blocks: contentBlocks(blocks.length ? blocks : base.blocks),
    stamps: Array.isArray(c.stamps) ? c.stamps : [],
    views: typeof c.views === "number" ? c.views : 0,
    taps: c.taps && typeof c.taps === "object" ? c.taps : {},
  };
}

export const SHOWCASE_STAMPS: GuestbookStamp[] = [
  {
    id: "s1",
    sticker: "★",
    note: "Queue up later?",
    from: "kai",
    createdAt: "2026-11-28T08:00:00.000Z",
    status: "approved",
  },
  {
    id: "s2",
    sticker: "♥",
    note: "Love the theme.",
    from: "nori",
    createdAt: "2026-11-29T12:00:00.000Z",
    status: "approved",
  },
];
