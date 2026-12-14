// Renders the PNG app icons, favicon.ico and the social link-preview image from the SVG sources in public/:
// app-icon.svg (brass mark on olive), brand-mark.svg (the full mark) and favicon.svg (the seal).
// Run after changing an SVG: `node scripts/generate-web-icons.mjs` (uses Playwright's Chromium,
// or installed Microsoft Edge when PLAYWRIGHT_CHANNEL=msedge).

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(rootDir, "public");
const iconsDir = path.join(publicDir, "icons");
// setContent pages cannot load file:// URLs, so fonts and images are inlined as data URIs.
const fontData = async (pkg, file) =>
  `data:font/woff2;base64,${(await readFile(path.join(rootDir, "node_modules", pkg, "files", file))).toString("base64")}`;
const dataUri = (markup) => `data:image/svg+xml;base64,${Buffer.from(markup).toString("base64")}`;

const appIcon = await readFile(path.join(publicDir, "app-icon.svg"), "utf8");
const mark = await readFile(path.join(publicDir, "brand-mark.svg"), "utf8");
const seal = await readFile(path.join(publicDir, "favicon.svg"), "utf8");
// The seal in ink, without the dark-scheme rule, for the .ico (which cannot adapt to the colour scheme).
const inkSeal = seal.replace(/<style>[\s\S]*?<\/style>/, "").replace("<path ", '<path fill="#1E1915" ');
// The full mark in white on transparent, for Android 13 themed icons.
const monochrome = mark.replaceAll("#1E1915", "#FFFFFF");
// The full mark in brass, for the link preview.
const brassMark = mark.replaceAll("#1E1915", "#C7A560");

// Launchers apply their own mask, so every icon is square. The medallion is about 77% of the canvas, just inside the
// 80% maskable safe circle, so the maskable icon is the same picture.
const icons = [
  { file: "apple-touch-icon.png", size: 180, markup: appIcon, transparent: false },
  { file: "icon-192.png", size: 192, markup: appIcon, transparent: false },
  { file: "icon-512.png", size: 512, markup: appIcon, transparent: false },
  { file: "icon-maskable-512.png", size: 512, markup: appIcon, transparent: false },
  { file: "icon-monochrome-512.png", size: 512, markup: monochrome, transparent: true, inset: 96 },
];

const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined });
const page = await browser.newPage();
await mkdir(iconsDir, { recursive: true });

async function renderSvg(markup, size, transparent, inset = 0) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<!doctype html>
    <style>html,body{margin:0;background:transparent}img{display:block;margin:${inset}px}</style>
    <img src="${dataUri(markup)}" width="${size - inset * 2}" height="${size - inset * 2}">`);
  await page.locator("img").evaluate((img) => img.decode());
  return page.screenshot({ omitBackground: transparent });
}

for (const icon of icons) {
  await writeFile(path.join(iconsDir, icon.file), await renderSvg(icon.markup, icon.size, icon.transparent, icon.inset));
  console.log(`icons/${icon.file}`);
}

// favicon.ico: the seal at 16 and 32 px, each stored as a PNG inside the ICO container.
const sizes = [16, 32];
const pngs = [];
for (const size of sizes) pngs.push(await renderSvg(inkSeal, size, true));
const header = Buffer.alloc(6 + 16 * pngs.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(pngs.length, 4);
let offset = header.length;
pngs.forEach((png, i) => {
  const entry = 6 + i * 16;
  header.writeUInt8(sizes[i], entry);
  header.writeUInt8(sizes[i], entry + 1);
  header.writeUInt8(0, entry + 2);
  header.writeUInt8(0, entry + 3);
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(png.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += png.length;
});
await writeFile(path.join(publicDir, "favicon.ico"), Buffer.concat([header, ...pngs]));
console.log("favicon.ico");

// Link preview: olive ground, brass mark on the left, the wordmark on the right in one colour (no rubricated N:
// a red initial belongs at the start of a prayer, not in a logo).
await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(`<!doctype html>
  <style>
    @font-face{font-family:"Alegreya";font-weight:400 900;src:url("${await fontData("@fontsource-variable/alegreya", "alegreya-latin-wght-normal.woff2")}")}
    @font-face{font-family:"Atkinson";font-weight:200 800;src:url("${await fontData("@fontsource-variable/atkinson-hyperlegible-next", "atkinson-hyperlegible-next-latin-wght-normal.woff2")}")}
    html,body{margin:0;width:1200px;height:630px}
    body{display:flex;align-items:center;gap:72px;padding:0 96px;box-sizing:border-box;background:#262A1D;color:#E4DED3}
    img{width:320px;height:320px;flex:none}
    h1{margin:0 0 20px;font:600 96px/1 "Alegreya",serif;letter-spacing:0.005em}
    p{margin:0;max-width:600px;font:400 32px/1.35 "Atkinson",sans-serif;color:#B0ABA0}
  </style>
  <img src="${dataUri(brassMark)}">
  <div>
    <h1>Nepsis Shield</h1>
    <p>Orthodox prayer, Scripture and the saints, for every day and for those who serve.</p>
  </div>`);
await page.evaluate(() => document.fonts.ready);
await page.locator("img").evaluate((img) => img.decode());
await page.screenshot({ path: path.join(publicDir, "og-image.png") });
console.log("og-image.png");

await browser.close();
