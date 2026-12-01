import { sortedBlocks } from "@/lib/page-model";
import type { PaneBlock, PanePage } from "@/types/pane";

const THEME_BG: Record<string, [string, string, string]> = {
  minimal: ["#f3f4f2", "#161c19", "#e24a28"],
  editorial: ["#f7f4ee", "#1a1714", "#1a1714"],
  warm: ["#f3e6c8", "#2b2118", "#c43c2c"],
  midnight: ["#12151c", "#e8eaef", "#8aa4ff"],
  monochrome: ["#f2f2f2", "#111111", "#111111"],
  pastel: ["#f4eef4", "#3b2f3c", "#7a5b8a"],
  nature: ["#eef3ea", "#1d2a1c", "#3f6b3a"],
  vibrant: ["#fff6ef", "#1a120e", "#ff4d2e"],
  clean_light: ["#ecf3f1", "#102018", "#ff5a36"],
  midnight_dark: ["#12151c", "#e8eaef", "#8aa4ff"],
  paper_note: ["#f3e6c8", "#2b2118", "#c43c2c"],
  ps2_memory: ["#16343f", "#d5f4f1", "#5ce1c5"],
  thermal_receipt: ["#efe4c4", "#1a1814", "#1a1814"],
};

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
) {
  const words = text.split(/\s+/);
  let line = "";
  let lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
      lines += 1;
      if (lines >= maxLines - 1) {
        let clipped = word;
        while (ctx.measureText(`${clipped}…`).width > maxWidth && clipped) {
          clipped = clipped.slice(0, -1);
        }
        ctx.fillText(`${clipped}…`, x, y);
        return;
      }
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, y);
}

function tileLabel(pane: PaneBlock): { title: string; body: string } {
  switch (pane.type) {
    case "link":
      return { title: pane.label, body: pane.url.replace(/^https?:\/\//, "") };
    case "copy":
      return { title: pane.label, body: pane.value };
    case "photo":
      return { title: pane.caption || "Photo", body: pane.alt || "" };
    case "text":
      return { title: "Note", body: pane.body };
  }
}

export function downloadStoryPng(card: PanePage): void {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const [bg, ink, accent] = THEME_BG[card.themeId] ?? THEME_BG.clean_light;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = accent;
  ctx.font = "700 36px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText("PANE", 80, 140);

  ctx.fillStyle = ink;
  ctx.font = "700 72px ui-serif, Georgia, serif";
  ctx.fillText(card.profile.displayName, 80, 230);
  ctx.font = "500 36px ui-sans-serif, system-ui, sans-serif";
  ctx.globalAlpha = 0.7;
  ctx.fillText(`@${card.username}`, 80, 280);
  ctx.globalAlpha = 1;

  const panes = sortedBlocks(card.blocks).slice(0, 6);
  let y = 340;
  panes.forEach((pane) => {
    const tall = pane.size === "2x2" ? 280 : 200;
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    if (card.themeId === "clean_light" || card.themeId === "paper_note" || card.themeId === "thermal_receipt") {
      ctx.fillStyle = "rgba(0,0,0,0.06)";
    }
    roundRect(ctx, 80, y, width - 160, tall, 28);
    ctx.fill();

    const { title, body } = tileLabel(pane);
    ctx.fillStyle = ink;
    ctx.font = "700 40px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText(title.slice(0, 28), 112, y + 64);
    ctx.globalAlpha = 0.8;
    ctx.font = "400 32px ui-sans-serif, system-ui, sans-serif";
    wrapText(ctx, body || " ", 112, y + 114, width - 224, 42, 2);
    ctx.globalAlpha = 1;
    y += tall + 24;
  });

  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.55;
  ctx.font = "600 28px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText("Made with Pane — pane.me", 80, height - 80);
  ctx.globalAlpha = 1;

  const url = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = url;
  link.download = `pane-${card.username}.png`;
  link.click();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
