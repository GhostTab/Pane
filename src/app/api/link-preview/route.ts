import { parsePublicHttpUrl } from "@/lib/safe-http";

const MAX_BYTES = 500_000;
const TIMEOUT_MS = 6000;
const MAX_REDIRECTS = 4;
const UA =
  "Mozilla/5.0 (compatible; PanePreview/1.0; +https://pane.me) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

type Preview = {
  title: string;
  description: string;
  image: string;
  source: string;
};

function sourceFromHost(host: string): string {
  const h = host.replace(/^www\./, "");
  if (h === "youtu.be" || h.endsWith("youtube.com")) return "YouTube";
  if (h.endsWith("spotify.com")) return "Spotify";
  if (h.endsWith("soundcloud.com")) return "SoundCloud";
  if (h.endsWith("vimeo.com")) return "Vimeo";
  return h;
}

function youtubeId(url: URL): string | null {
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
}

function oembedEndpoint(url: URL): string | null {
  const host = url.hostname.replace(/^www\./, "");
  const href = url.toString();
  if (host === "youtu.be" || host.endsWith("youtube.com")) {
    return `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(href)}`;
  }
  if (host.endsWith("spotify.com")) {
    return `https://open.spotify.com/oembed?url=${encodeURIComponent(href)}`;
  }
  if (host.endsWith("soundcloud.com")) {
    return `https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(href)}`;
  }
  if (host.endsWith("vimeo.com")) {
    return `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(href)}`;
  }
  return null;
}

async function fetchLimited(url: URL, accept: string): Promise<Response | null> {
  let current = url;
  for (let i = 0; i <= MAX_REDIRECTS; i += 1) {
    if (!parsePublicHttpUrl(current.toString())) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    let res: Response;
    try {
      res = await fetch(current.toString(), {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: { Accept: accept, "User-Agent": UA },
      });
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) return null;
      current = new URL(loc, current);
      continue;
    }
    return res;
  }
  return null;
}

function attr(html: string, keys: string[]): string {
  for (const key of keys) {
    const re = new RegExp(
      `<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`,
      "i",
    );
    const re2 = new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`,
      "i",
    );
    const m = html.match(re) ?? html.match(re2);
    if (m?.[1]) return decode(m[1]);
  }
  return "";
}

function decode(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function titleTag(html: string): string {
  const m = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  return m?.[1] ? decode(m[1]).trim() : "";
}

function absolutize(src: string, base: URL): string {
  try {
    return new URL(src, base).toString();
  } catch {
    return src;
  }
}

async function fromOembed(target: URL): Promise<Preview | null> {
  const endpoint = oembedEndpoint(target);
  if (!endpoint) return null;
  const parsed = parsePublicHttpUrl(endpoint);
  if (!parsed) return null;
  const res = await fetchLimited(parsed, "application/json, text/javascript, */*;q=0.8");
  if (!res || !res.ok) return null;
  const json = (await res.json().catch(() => null)) as {
    title?: string;
    thumbnail_url?: string;
    author_name?: string;
  } | null;
  if (!json) return null;
  return {
    title: json.title ?? "",
    description: json.author_name ?? "",
    image: json.thumbnail_url ?? "",
    source: sourceFromHost(target.hostname),
  };
}

async function fromOpenGraph(target: URL): Promise<Preview | null> {
  const res = await fetchLimited(target, "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8");
  if (!res || !res.ok) return null;
  const type = res.headers.get("content-type") ?? "";
  if (type && !type.includes("html") && !type.includes("xml") && !type.includes("json")) {
    return null;
  }
  const buf = await res.arrayBuffer();
  const slice = buf.byteLength > MAX_BYTES ? buf.slice(0, MAX_BYTES) : buf;
  const html = new TextDecoder("utf-8", { fatal: false }).decode(slice);
  const image = attr(html, ["og:image", "og:image:url", "twitter:image", "twitter:image:src"]);
  const title = attr(html, ["og:title", "twitter:title"]) || titleTag(html);
  const description = attr(html, [
    "og:description",
    "twitter:description",
    "description",
  ]);
  return {
    title,
    description,
    image: image ? absolutize(image, target) : "",
    source: sourceFromHost(target.hostname),
  };
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { url?: string } | null;
  const target = parsePublicHttpUrl(body?.url ?? "");
  if (!target) {
    return Response.json(
      { error: "Enter a public http(s) URL." },
      { status: 400 },
    );
  }

  const yt = youtubeId(target);
  const oembed = await fromOembed(target);
  const needOg = !oembed?.image || !oembed.title;
  const og = needOg ? await fromOpenGraph(target) : null;

  const data: Preview = {
    title: (oembed?.title || og?.title || "").slice(0, 120),
    description: (oembed?.description || og?.description || "").slice(0, 180),
    image:
      oembed?.image ||
      og?.image ||
      (yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : ""),
    source: oembed?.source || og?.source || sourceFromHost(target.hostname),
  };

  return Response.json(data);
}
