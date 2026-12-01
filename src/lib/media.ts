const TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export function cssUrl(src: string): string {
  return `url(${JSON.stringify(src)})`;
}

export async function readImageFile(
  file: File,
  options?: { maxBytes?: number | null },
): Promise<{ ok: true; url: string; blob: Blob } | { ok: false; reason: string }> {
  if (!TYPES.has(file.type) && !file.type.startsWith("image/")) {
    return {
      ok: false,
      reason: "Use a JPG, PNG, WebP, or GIF image.",
    };
  }
  const max = options?.maxBytes;
  if (typeof max === "number" && file.size > max) {
    return {
      ok: false,
      reason: `Keep that image under ${Math.round(max / 1_000_000)} MB.`,
    };
  }
  const url = URL.createObjectURL(file);
  return { ok: true, url, blob: file };
}
