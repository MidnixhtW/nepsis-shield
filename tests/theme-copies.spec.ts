import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";

// brand.css is the source of every theme colour. The boot screen (index.html), the first paint (theme-boot.js) and
// the theme picker (ThemeSwatch.tsx) keep hand copies, so this checks the copies still match. No page is opened.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");

function hslToHex(value: string) {
  const [h, s, l] = value.replace(/%/g, "").trim().split(/\s+/).map(Number);
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255).toString(16).padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`.toUpperCase();
}

/** The copies were converted by hand, so a channel may be one off from this conversion's rounding. */
function near(copy: string | undefined, hex: string) {
  if (!copy) return false;
  return [1, 3, 5].every((i) => Math.abs(parseInt(copy.slice(i, i + 2), 16) - parseInt(hex.slice(i, i + 2), 16)) <= 1);
}

const THEMES = ["parchment", "blue-cream", "athos", "paschal", "theophany", "vigil", "dark", "lenten", "midnight", "night-watch"];

/** Each theme's colours from brand.css, as hex. A block belongs to the first theme class in its selector. */
function brandColours() {
  const css = read("src/styles/brand.css");
  const out: Record<string, Record<string, string>> = {};
  for (const block of css.matchAll(/html:where\(\.([\w-]+)[^{]*\{([^}]*)\}/g)) {
    const [, theme, body] = block;
    if (!THEMES.includes(theme) || out[theme]) continue;
    out[theme] = {};
    for (const decl of body.matchAll(/--([\w-]+):\s*(\d+ \d+% \d+%);/g)) out[theme][decl[1]] = hslToHex(decl[2]);
  }
  return out;
}

test("hand copies of the theme colours match brand.css", () => {
  const brand = brandColours();
  expect(Object.keys(brand).sort()).toEqual([...THEMES].sort());

  const boot = read("index.html");
  const pageScript = read("public/theme-boot.js");
  const swatches = read("src/components/app/ThemeSwatch.tsx");
  for (const theme of THEMES) {
    const colours = brand[theme];
    const bootLine = boot.match(new RegExp(`html\\[data-boot="${theme}"\\][^\\n]*`))?.[0] ?? "";
    const bootValue = (name: string) => bootLine.match(new RegExp(`--boot-${name}: (#[0-9A-F]{6});`, "i"))?.[1];
    expect(near(bootValue("page"), colours.page), `index.html boot page for ${theme}`).toBe(true);
    expect(near(bootValue("ink"), colours.ink), `index.html boot ink for ${theme}`).toBe(true);
    expect(near(bootValue("soft"), colours["ink-soft"]), `index.html boot soft ink for ${theme}`).toBe(true);
    const scriptPage = pageScript.match(new RegExp(`"?${theme}"?: "(#[0-9A-F]{6})"`, "i"))?.[1];
    expect(near(scriptPage, colours.page), `theme-boot.js page colour for ${theme}`).toBe(true);
    const swatch = swatches.match(new RegExp(`value: "${theme}"[^\\n]*`))?.[0] ?? "";
    expect(near(swatch.match(/page: "(#[0-9A-F]{6})"/i)?.[1], colours.page), `ThemeSwatch page for ${theme}`).toBe(true);
    expect(near(swatch.match(/ink: "(#[0-9A-F]{6})"/i)?.[1], colours.ink), `ThemeSwatch ink for ${theme}`).toBe(true);
  }
});
