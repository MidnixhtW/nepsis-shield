// Writes public/brand-mark.svg, favicon.svg and app-icon.svg from the traced shield in drawings.ts.
import { readFile, writeFile } from "node:fs/promises";
const src = await readFile("src/components/app/drawings.ts", "utf8");
const pick = (k) => src.match(new RegExp(`"${k}": "([^"]+)"`))[1];
const full = pick("full");
const seal = pick("seal");
const note = "<!-- The Nepsis Shield mark, drawn with ElevenLabs and traced (scripts/illustrations). -->";
await writeFile("public/brand-mark.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">\n  ${note}\n  <title>Nepsis Shield</title>\n  <path fill="#1E1915" fill-rule="evenodd" d="${full}"/>\n</svg>\n`);
await writeFile("public/favicon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">\n  <style>path{fill:#1E1915}@media (prefers-color-scheme:dark){path{fill:#C7A560}}</style>\n  <path fill-rule="evenodd" d="${seal}"/>\n</svg>\n`);
await writeFile("public/app-icon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">\n  ${note}\n  <rect width="512" height="512" fill="#262A1D"/>\n  <path transform="translate(51.2 51.2) scale(0.4)" fill="#C7A560" stroke="#C7A560" stroke-width="10" stroke-linejoin="round" fill-rule="evenodd" d="${full}"/>\n</svg>\n`);
