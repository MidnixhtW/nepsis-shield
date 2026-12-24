// St Michael Through the Ages: renders every image layer at the Pixel Watch's 480x480.
// Each painting: the centre square of its 1280x720 source, nudged up so the halo sits high
// and the feet fall under the dark band that carries the time.
// Usage: node art/render.mjs   (run from the project folder)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { TOKENS } from '../../../shared/calendar.mjs';
import { TRADITIONS } from './traditions.mjs';

const OUT = 'res/drawable-nodpi';
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) if (f.endsWith('.png')) unlinkSync(`${OUT}/${f}`);
const FONT = 'res/font/gfs_didot.ttf';
const T = TOKENS.color;
const placements = {};
function render(name, body, [x, y, w, h] = [0, 0, 480, 480], defs = '') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" font-family="GFS Didot"><defs>${defs}</defs>${body}</svg>`;
  writeFileSync(`${OUT}/${name}.png`, new Resvg(svg, { fitTo: { mode: 'width', value: w }, font: { fontFiles: [FONT], loadSystemFonts: false, defaultFontFamily: 'GFS Didot' } }).render().asPng());
  placements[name] = { x, y, w, h };
}

// Source crop: x 280-1000 of 1280 (the centre square), scaled 720 -> 480, lifted 22 px.
const LIFT = 22, S = 480 / 720;
const painting = (key) => `<image href="data:image/png;base64,${readFileSync(`art/src/${key}.png`).toString('base64')}" x="${-280 * S}" y="${-LIFT}" width="${1280 * S}" height="${720 * S}"/>`;
// Circular falloff so the edge melts into the glass; the image keeps 24 px of black below it for the slow zoom.
const EDGE = `<radialGradient id="edge" cx="240" cy="240" r="240" gradientUnits="userSpaceOnUse"><stop offset="0.78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="1"/></radialGradient>`;
for (const { key } of TRADITIONS) render(`paint_${key}`, `<rect width="480" height="480" fill="#000"/>${painting(key)}<rect width="480" height="480" fill="url(#edge)"/>`, undefined, EDGE);

// Dark band behind the time, tradition name and date (not zoomed, so the text never swims).
const BAND = `<linearGradient id="band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="0.42" stop-color="#000" stop-opacity="0.72"/><stop offset="1" stop-color="#000" stop-opacity="0.95"/></linearGradient>`;
render('band', `<rect x="0" y="270" width="480" height="210" fill="url(#band)"/>`, [0, 270, 480, 210], BAND);

// Thin gold rule between time and tradition name, and the always-on version.
render('rule', `<g stroke="${T.gold}" stroke-width="1"><line x1="196" y1="401" x2="226" y2="401"/><line x1="254" y1="401" x2="284" y2="401"/></g>
<path d="M240,396 l4,5 -4,5 -4,-5z" fill="${T.gold}"/>`, [190, 394, 100, 14]);
render('rule_dim', `<g stroke="${T.ambientLine}" stroke-width="1"><line x1="196" y1="401" x2="226" y2="401"/><line x1="254" y1="401" x2="284" y2="401"/></g>
<path d="M240,396 l4,5 -4,5 -4,-5z" fill="${T.ambientLine}"/>`, [190, 394, 100, 14]);
render('tap', '', [0, 0, 4, 4]);

// Preview (watch face picker): the Byzantine icon with a sample time.
render('preview', `<rect width="480" height="480" fill="#000"/>${painting('byzantine')}<rect width="480" height="480" fill="url(#edge)"/><rect x="0" y="270" width="480" height="210" fill="url(#band)"/>
<text x="240" y="384" text-anchor="middle" font-size="70" fill="${T.cream}">10:08</text>
<text x="240" y="428" text-anchor="middle" font-size="16" fill="${T.gold}" letter-spacing="2">BYZANTINE ICON</text>`, undefined, EDGE + BAND);

writeFileSync('art/placements.json', JSON.stringify(placements, null, 1));
console.error(`rendered ${Object.keys(placements).length} images`);
