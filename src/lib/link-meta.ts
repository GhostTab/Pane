export type LinkPreview = {
  title: string;
  description: string;
  image: string;
  source: string;
};

const memory = new Map<string, LinkPreview>();

export function normalizeUrl(raw: string): string {
  const value = raw.trim();
  if (!value) return value;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return value;
  return `https://${value}`;
}

export function detectSource(url: string): string {
  try {
    const host = new URL(normalizeUrl(url)).hostname.replace(/^www\./, "");
    if (host === "youtu.be" || host.endsWith("youtube.com")) return "YouTube";
    if (host.endsWith("spotify.com")) return "Spotify";
    if (host.endsWith("soundcloud.com")) return "SoundCloud";
    if (host.endsWith("vimeo.com")) return "Vimeo";
    return host || "Link";
  } catch {
    return "Link";
  }
}

export function youtubeVideoId(raw: string): string | null {
  try {
    const url = new URL(normalizeUrl(raw));
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      return url.pathname.split("/").filter(Boolean)[0] ?? null;
    }
    if (!host.endsWith("youtube.com")) return null;
    const v = url.searchParams.get("v");
    if (v) return v;
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "live") {
      return parts[1] ?? null;
    }
    return null;
  } catch {
    return null;
  }
}

export function localPreviewFallback(url: string): Partial<LinkPreview> {
  const id = youtubeVideoId(url);
  if (id) {
    return {
      source: "YouTube",
      image: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }
  return { source: detectSource(url) };
}

export async function requestLinkPreview(
  raw: string,
): Promise<{ ok: true; data: LinkPreview } | { ok: false; reason: string }> {
  const url = normalizeUrl(raw);
  const cached = memory.get(url);
  if (cached) return { ok: true, data: cached };

  const fallback = localPreviewFallback(url);

  try {
    const res = await fetch("/api/link-preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    const json = (await res.json().catch(() => null)) as
      | (Partial<LinkPreview> & { error?: string })
      | null;
    if (!res.ok || !json || json.error) {
      if (fallback.image) {
        const data: LinkPreview = {
          title: "",
          description: "",
          image: fallback.image,
          source: fallback.source ?? detectSource(url),
        };
        memory.set(url, data);
        return { ok: true, data };
      }
      return {
        ok: false,
        reason:
          json?.error ||
          "Couldn’t fetch a preview. Add a title and image yourself.",
      };
    }
    const data: LinkPreview = {
      title: json.title ?? "",
      description: json.description ?? "",
      image: json.image || fallback.image || "",
      source: json.source ?? fallback.source ?? detectSource(url),
    };
    memory.set(url, data);
    return { ok: true, data };
  } catch {
    if (fallback.image) {
      const data: LinkPreview = {
        title: "",
        description: "",
        image: fallback.image,
        source: fallback.source ?? "YouTube",
      };
      memory.set(url, data);
      return { ok: true, data };
    }
    return {
      ok: false,
      reason: "Couldn’t fetch a preview. Add a title and image yourself.",
    };
  }
}
