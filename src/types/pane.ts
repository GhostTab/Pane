/** Domain types for a Pane page (local-first until Supabase schema lands). */

export type PaneSize = "1x1" | "2x1" | "2x2";

export type PaneType = "link" | "copy" | "photo" | "text";

export type ThemeId =
  | "minimal"
  | "editorial"
  | "warm"
  | "midnight"
  | "monochrome"
  | "pastel"
  | "nature"
  | "vibrant"
  | "ps2_memory"
  | "thermal_receipt"
  | "clean_light"
  | "midnight_dark"
  | "paper_note";

export type ThemeTier = "free" | "pro";
export type Visibility = "public" | "unlisted";
export type TypeScale = "sm" | "md" | "lg";
export type BlockRadius = "sharp" | "soft";
export type GridGap = "tight" | "regular" | "loose";
export type BgPosition = "center" | "top" | "bottom";
export type BgSize = "cover" | "contain";

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  tier: ThemeTier;
  tagline: string;
}

export interface SocialLink {
  id: string;
  label: string;
  url: string;
}

export interface PageProfile {
  displayName: string;
  bio?: string;
  status?: string;
  location?: string;
  avatarUrl?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  socials: SocialLink[];
}

export interface PageAppearance {
  backgroundUrl?: string;
  backgroundStored?: boolean;
  backgroundPosition: BgPosition;
  backgroundSize: BgSize;
  overlay: boolean;
  overlayOpacity: number;
  typeScale: TypeScale;
  blockRadius: BlockRadius;
  gridGap: GridGap;
}

export interface PaneBlockBase {
  id: string;
  type: PaneType;
  size: PaneSize;
  order: number;
}

export interface LinkPane extends PaneBlockBase {
  type: "link";
  label: string;
  url: string;
  previewImage?: string;
  previewTitle?: string;
  previewDescription?: string;
  source?: string;
  imageLocked?: boolean;
}

export interface CopyPane extends PaneBlockBase {
  type: "copy";
  label: string;
  value: string;
  kind?: string;
}

export interface PhotoPane extends PaneBlockBase {
  type: "photo";
  imageUrl: string;
  alt?: string;
  caption?: string;
  heading?: string;
}

export interface TextPane extends PaneBlockBase {
  type: "text";
  heading?: string;
  body: string;
}

export type PaneBlock = LinkPane | CopyPane | PhotoPane | TextPane;

export type StampStatus = "pending" | "approved" | "hidden";

export interface GuestbookStamp {
  id: string;
  sticker: string;
  note: string;
  from: string;
  createdAt: string;
  status: StampStatus;
}

export interface PanePage {
  username: string;
  profile: PageProfile;
  themeId: ThemeId;
  appearance: PageAppearance;
  published: boolean;
  visibility: Visibility;
  blocks: PaneBlock[];
  stamps: GuestbookStamp[];
  views: number;
  taps: Record<string, number>;
}

/** @deprecated Use PanePage. Kept for v1 localStorage migration. */
export type PaneCard = PanePage;

export const FREE_PANE_LIMIT = 8;

export const DEFAULT_APPEARANCE: PageAppearance = {
  backgroundUrl: "",
  backgroundStored: false,
  backgroundPosition: "center",
  backgroundSize: "cover",
  overlay: true,
  overlayOpacity: 45,
  typeScale: "md",
  blockRadius: "sharp",
  gridGap: "regular",
};

export const THEME_ALIASES: Record<string, ThemeId> = {
  clean_light: "minimal",
  midnight_dark: "midnight",
  paper_note: "warm",
};

export const FREE_THEMES: ThemeDefinition[] = [
  {
    id: "minimal",
    name: "Minimal",
    tier: "free",
    tagline: "Quiet paper, precise type",
  },
  {
    id: "editorial",
    name: "Editorial",
    tier: "free",
    tagline: "Magazine contrast",
  },
  {
    id: "warm",
    name: "Warm",
    tier: "free",
    tagline: "Cream, earth, ink",
  },
  {
    id: "midnight",
    name: "Midnight",
    tier: "free",
    tagline: "Low light, high contrast",
  },
  {
    id: "monochrome",
    name: "Monochrome",
    tier: "free",
    tagline: "Black, white, gray",
  },
  {
    id: "pastel",
    name: "Soft Pastel",
    tier: "free",
    tagline: "Muted color wash",
  },
  {
    id: "nature",
    name: "Nature",
    tier: "free",
    tagline: "Moss and stone",
  },
  {
    id: "vibrant",
    name: "Vibrant",
    tier: "free",
    tagline: "Bold accent, clear type",
  },
];

export const PRO_THEMES: ThemeDefinition[] = [
  {
    id: "ps2_memory",
    name: "PS2 Memory Card",
    tier: "pro",
    tagline: "Teal plastic, save-slot",
  },
  {
    id: "thermal_receipt",
    name: "Thermal Receipt",
    tier: "pro",
    tagline: "Cafe checkout, ruled",
  },
];

export const ALL_THEMES: ThemeDefinition[] = [...FREE_THEMES, ...PRO_THEMES];

export const STICKERS = ["★", "♥", "✿", "✦", "♪", "☀", "◆", "▲"] as const;
