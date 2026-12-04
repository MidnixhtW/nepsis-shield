// Composites rendered layers into a test image, to check states without a watch.
// Usage: node art/mockup.mjs out.png layer1 layer2 ... [--time 21:05] [--seal 3]
import { readFileSync, writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const [out, ...rest] = process.argv.slice(2);
const opt = (k) => { const i = rest.indexOf(k); return i >= 0 ? rest.splice(i, 2)[1] : null; };
const time = opt('--time') ?? '10:08', seal = opt('--seal');
const P = JSON.parse(readFileSync('art/placements.json', 'utf8'));
const img = (n) => `<image href="data:image/png;base64,${readFileSync(`res/drawable-nodpi/${n}.png`).toString('base64')}" x="${P[n].x}" y="${P[n].y}" width="${P[n].w}" height="${P[n].h}"/>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" font-family="GFS Didot">
<rect width="480" height="480" fill="#000"/>${rest.map(img).join('')}
${seal ? `<text x="451" y="302" font-size="14" fill="#ffe6d0" text-anchor="middle">${seal}</text>` : ''}
<text x="240" y="379" font-size="45" fill="#f3d77a" text-anchor="middle">${time}</text>
<text x="240" y="402" font-size="18" fill="#f3ead2" text-anchor="middle">Sun 29 Nov</text></svg>`;
writeFileSync(out, new Resvg(svg, { font: { fontFiles: ['res/font/gfs_didot.ttf'], loadSystemFonts: false, defaultFontFamily: 'GFS Didot' } }).render().asPng());
