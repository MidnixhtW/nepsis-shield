import { SHIELDS } from "@/components/app/drawings";
import { PUBLIC_SITE_URL } from "@/lib/publicSite";

// Story-sized (1080 x 1920) share images for Instagram, TikTok and messages, drawn on a canvas in the
// current theme's colours. The image is made on the device from the app's own files. Only the Church's text goes on a
// card, with the app's name and address at the foot: never anything about the person's own prayer.

export type ShareCardInput = {
  /** Where the text comes from, e.g. "A word from the Fathers". Joined into the line under the text, never drawn above it. */
  context: string;
  /** The main text: a saying, a verse, a saint's name. */
  text: string;
  /** Who said it, or the reference. */
  attribution?: string;
  /** The app's own address for an icon to show above the text. Left out if it can't be loaded. */
  imageUrl?: string;
};

const WIDTH = 1080;
const HEIGHT = 1920;
const MARGIN = 110;
const FOOTER = 300;
// The app's address, small at the foot of every card: "nepsisshield.com".
const ADDRESS = new URL(PUBLIC_SITE_URL).host.replace(/^www\./, "");
// Arabic and Hebrew lines are set right to left, against the right margin.
const RIGHT_TO_LEFT = /[\u0590-\u08FF]/;
// The seal from BrandMark (1024-unit viewBox): a solid disc with the three-bar cross knocked out.
const SEAL_PATH = SHIELDS.seal;

function themeColor(name: string, fallback: string, alpha = 1) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (!value) return fallback;
  const [h, s, l] = value.split(/\s+/);
  return `hsla(${h}, ${s}, ${l}, ${alpha})`;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  for (const [index, paragraph] of text.split("\n").entries()) {
    // An empty line between paragraphs (a greeting in each language) keeps them apart; it is drawn half height.
    if (index > 0) lines.push("");
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

// The icons are the app's own files, so they can be drawn into the canvas and exported.
function loadImage(url: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = url;
    setTimeout(() => resolve(null), 8000);
  });
}

// An image without cross-origin permission would block saving the canvas, so test it on a scratch canvas first.
function canExport(image: HTMLImageElement) {
  try {
    const probe = document.createElement("canvas");
    probe.width = 1;
    probe.height = 1;
    const context = probe.getContext("2d");
    context?.drawImage(image, 0, 0, 1, 1);
    context?.getImageData(0, 0, 1, 1);
    return true;
  } catch {
    return false;
  }
}

export async function renderShareCard(input: ShareCardInput): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  // Fallbacks are the Iconostasis colours, the default theme, in case a token cannot be read.
  const background = themeColor("--page", "#0E0D0B");
  const foreground = themeColor("--ink", "#EDE3CF");
  const rubric = themeColor("--rubric", "#E0675F");
  const border = themeColor("--rule", "#5A4A2A");

  // A flat page, as in the app: no gradient, no glow.
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  await document.fonts?.ready;
  // The Greek and Cyrillic letters of the typeface are separate files that load only when a page uses them, so ask
  // for the ones this card needs before drawing. Without them the card falls back to Georgia.
  await Promise.all(
    ["500 84px", "italic 500 44px"].map((font) => document.fonts?.load(`${font} "Alegreya Variable"`, `${input.text} ${input.attribution ?? ""} ${input.context}`).catch(() => [])),
  );
  const image = input.imageUrl ? await loadImage(input.imageUrl) : null;
  const icon = image && canExport(image) ? image : null;

  // Measure everything first so the whole block can sit in the middle of the card.
  const iconHeight = icon ? Math.min(640, (icon.height / icon.width) * (WIDTH - MARGIN * 2)) : 0;
  const iconWidth = icon ? (icon.width / icon.height) * iconHeight : 0;
  const textRoom = HEIGHT - FOOTER - 200 - (icon ? iconHeight + 90 : 0);
  let size = 84;
  let lines: string[] = [];
  for (; size >= 40; size -= 4) {
    ctx.font = `500 ${size}px "Alegreya Variable", Georgia, serif`;
    lines = wrap(ctx, input.text, WIDTH - MARGIN * 2);
    if (lines.length * size * 1.38 <= textRoom) break;
  }
  // Under the text: who said it, then where it comes from, in the rubric's italic. Sentence case, no tracking.
  const credit = [...new Set([input.attribution?.trim(), input.context.trim()].filter(Boolean))].join(". ");
  ctx.font = 'italic 500 44px "Alegreya Variable", Georgia, serif';
  const attribution = credit ? wrap(ctx, credit, WIDTH - MARGIN * 2) : [];
  const blockHeight = (icon ? iconHeight + 90 : 0) + lines.length * size * 1.38 + (attribution.length ? 30 + attribution.length * 58 : 0);
  let y = Math.max(140, (HEIGHT - FOOTER - blockHeight) / 2);

  if (icon) {
    // Square corners and a 1px keyline, as icons are shown in the app. Nothing is drawn over the icon.
    const x = (WIDTH - iconWidth) / 2;
    ctx.drawImage(icon, x, y, iconWidth, iconHeight);
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, iconWidth - 2, iconHeight - 2);
    y += iconHeight + 90;
  }

  ctx.fillStyle = foreground;
  ctx.font = `500 ${size}px "Alegreya Variable", Georgia, serif`;
  for (const line of lines) {
    if (!line) {
      y += size * 0.5;
      continue;
    }
    y += size;
    if (RIGHT_TO_LEFT.test(line)) {
      ctx.save();
      ctx.direction = "rtl";
      ctx.textAlign = "right";
      ctx.fillText(line, WIDTH - MARGIN, y);
      ctx.restore();
    } else ctx.fillText(line, MARGIN, y);
    y += size * 0.38;
  }

  if (attribution.length) {
    y += 30;
    ctx.fillStyle = rubric;
    ctx.font = 'italic 500 44px "Alegreya Variable", Georgia, serif';
    for (const line of attribution) {
      y += 44;
      ctx.fillText(line, MARGIN, y);
      y += 14;
    }
  }

  // The foot: the seal and the wordmark on one line, in ink.
  ctx.fillStyle = border;
  ctx.fillRect(MARGIN, HEIGHT - 230, WIDTH - MARGIN * 2, 2);
  const sealSize = 56;
  const sealY = HEIGHT - 170;
  ctx.save();
  ctx.translate(MARGIN, sealY);
  ctx.scale(sealSize / 1024, sealSize / 1024);
  ctx.fillStyle = foreground;
  ctx.fill(new Path2D(SEAL_PATH), "evenodd");
  ctx.restore();
  ctx.fillStyle = foreground;
  ctx.font = '600 50px "Alegreya Variable", Georgia, serif';
  ctx.textBaseline = "middle";
  ctx.fillText("Nepsis Shield", MARGIN + sealSize + 24, sealY + sealSize / 2 + 2);
  // The address, small and quiet, on the same line at the right margin.
  ctx.fillStyle = themeColor("--ink-soft", "#B9AC93");
  ctx.font = '500 36px "Alegreya Variable", Georgia, serif';
  ctx.textAlign = "right";
  ctx.fillText(ADDRESS, WIDTH - MARGIN, sealY + sealSize / 2 + 2);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No image"))), "image/png"));
}

/** Opens the share sheet with the image, or saves it when the device can't share files. */
export async function shareCard(input: ShareCardInput, fileName: string) {
  const blob = await renderShareCard(input);
  const file = new File([blob], fileName, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: input.context });
    return "shared" as const;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return "saved" as const;
}
