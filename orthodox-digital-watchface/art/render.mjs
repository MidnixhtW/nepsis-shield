// Orthodox Digital: renders every layer at the Pixel Watch 5's native 480x480.
// Dark theme on true black; gold work kept inside radius 214 (89%) so the edge melts into the glass.
// Moving layers (screen on only): cross shimmer frames, rotating rosette, comet pearl, lamp flame and glow, heartbeat.
// Usage: node art/render.mjs [mockupDir]   (run from the project folder)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const OUT = 'res/drawable-nodpi';
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) if (f.endsWith('.png')) unlinkSync(`${OUT}/${f}`); // start clean
const FONT = 'res/font/gfs_didot.ttf';
// Dark palette: muted golds, nothing near white except tiny specular highlights.
export const COLOR = {
  gold: '#c9a95a', goldHi: '#ead08a', goldLo: '#7d5f22', cream: '#e2cd96', crimson: '#c4413a',
  track: '#17130b', dim: '#5a4620', dimLine: '#3a2e14', rosette: '#2a200d',
};
const C = COLOR;
const DEFS = `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.goldHi}"/><stop offset="0.55" stop-color="${C.gold}"/><stop offset="1" stop-color="${C.goldLo}"/></linearGradient>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>
<filter id="softer" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>`;
const placements = {};
function render(name, body, [x, y, w, h] = [0, 0, 480, 480], defs = '') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" font-family="GFS Didot"><defs>${DEFS}${defs}</defs>${body}</svg>`;
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: w }, font: { fontFiles: [FONT], loadSystemFonts: false, defaultFontFamily: 'GFS Didot' } }).render().asPng();
  writeFileSync(`${OUT}/${name}.png`, png);
  placements[name] = { x, y, w, h };
}
const f = (n) => n.toFixed(1);
const polar = (r, deg, cx = 240, cy = 240) => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)];
function arc(r, a0, a1) {
  const [x0, y0] = polar(r, a0), [x1, y1] = polar(r, a1);
  return `M${f(x0)},${f(y0)} A${r},${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0},${a1 > a0 ? 1 : 0} ${f(x1)},${f(y1)}`;
}

// ---------- Three-bar Orthodox cross with IC XC NI KA ----------
function crossShapes(attrs) {
  const bud = (x, y) => `<circle cx="${x}" cy="${y}" r="5" ${attrs}/>`;
  return `<rect x="235" y="52" width="10" height="96" ${attrs}/><rect x="222" y="62" width="36" height="7" ${attrs}/>
<rect x="198" y="82" width="84" height="9" ${attrs}/><polygon points="215,119 265,133 265,140 215,126" ${attrs}/>
${bud(240, 50)}${bud(240, 150)}${bud(222, 65.5)}${bud(258, 65.5)}${bud(196, 86.5)}${bud(284, 86.5)}`;
}
// "Jesus Christ conquers" (the English of IC XC NI KA): beside the main bar, and beneath the cross.
const letters = (c) => `<g font-size="12.5" fill="${c}" letter-spacing="1.2">
<text x="189" y="91" text-anchor="end">JESUS</text><text x="291" y="91">CHRIST</text>
<text x="240" y="167" text-anchor="middle" font-size="11" letter-spacing="3">CONQUERS</text></g>`;
const CROSS = [140, 38, 200, 134];
// Cross with a soft drop shadow for depth, and a thin bevel highlight down its left edges.
render('cross', `<g transform="translate(0 2.5)" filter="url(#soft)" opacity="0.7">${crossShapes('fill="#000"')}</g>
${crossShapes(`fill="url(#g)" stroke="${C.goldLo}" stroke-width="0.6"`)}
<g fill="${C.goldHi}" opacity="0.55"><rect x="236" y="53" width="1.6" height="94"/><rect x="199" y="83" width="82" height="1.4"/><rect x="223" y="63" width="34" height="1.2"/></g>
${letters(C.cream)}`, CROSS);
// Shimmer: 16 frames of a light band sweeping diagonally across the cross, clipped to its shape.
const SHINE_FRAMES = 16;
for (let k = 0; k < SHINE_FRAMES; k++) {
  const t = -0.35 + (1.7 * k) / (SHINE_FRAMES - 1);
  const cx = 186 + t * 108; // the band sweeps across the cross itself (x 186-294)
  render(`shine_${k}`, `<g clip-path="url(#cc)"><g transform="rotate(25 ${f(cx)} 98)"><rect x="${f(cx - 14)}" y="0" width="28" height="200" fill="url(#band)"/></g></g>`, CROSS,
    `<clipPath id="cc">${crossShapes('')}</clipPath><linearGradient id="band" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff3cf" stop-opacity="0"/><stop offset="0.5" stop-color="#fff3cf" stop-opacity="0.85"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></linearGradient>`);
}

// ---------- Static layer: pearled ring with small crosses, arc tracks ----------
const R_RING = 206, R_ARC = 192;
let ring = `<circle cx="240" cy="240" r="${R_RING}" fill="none" stroke="url(#g)" stroke-width="1.1" opacity="0.85"/>`;
for (let a = 5; a < 360; a += 10) { const [x, y] = polar(R_RING + 7, a); ring += `<circle cx="${f(x)}" cy="${f(y)}" r="1.4" fill="${C.cream}" fill-opacity="0.55"/>`; }
for (const a of [90, 180, 270]) {
  const [x, y] = polar(R_RING, a);
  ring += `<rect x="${f(x - 1.5)}" y="${f(y - 6)}" width="3" height="12" fill="url(#g)"/><rect x="${f(x - 6)}" y="${f(y - 1.5)}" width="12" height="3" fill="url(#g)"/>`;
}
const STEPS = [215, 325], BATT = [145, 35];
const tracks = `<g fill="none" stroke="${C.track}" stroke-width="6" stroke-linecap="round"><path d="${arc(R_ARC, ...STEPS)}"/><path d="${arc(R_ARC, ...BATT)}"/></g>`;
render('base', ring + tracks);

// ---------- Rosette: a faint 12-petal Byzantine rosette that turns slowly behind the time ----------
let ros = `<g fill="none" stroke="${C.rosette}" stroke-width="1.2">`;
for (let i = 0; i < 12; i++) { const [x, y] = polar(62, i * 30, 240, 240); ros += `<circle cx="${f(x)}" cy="${f(y)}" r="62"/>`; }
ros += `<circle cx="240" cy="240" r="124"/><circle cx="240" cy="240" r="132"/></g>`;
for (let i = 0; i < 24; i++) { const [x, y] = polar(128, i * 15 + 7.5); ros += `<circle cx="${f(x)}" cy="${f(y)}" r="1.3" fill="${C.rosette}"/>`; }
render('rosette', ros, [100, 100, 280, 280]);

// ---------- Progress arcs: 40 steps each, with a glowing tip ----------
const L_REGION = [30, 74, 102, 332], R_REGION = [348, 74, 102, 332];
const tip = (a, c) => { const [x, y] = polar(R_ARC, a); return `<circle cx="${f(x)}" cy="${f(y)}" r="6" fill="${c}" opacity="0.5" filter="url(#soft)"/><circle cx="${f(x)}" cy="${f(y)}" r="2.2" fill="#fff3cf"/>`; };
const ARC_STEPS = 40;
for (let k = 1; k <= ARC_STEPS; k++) {
  const sa = STEPS[0] + ((STEPS[1] - STEPS[0]) * k) / ARC_STEPS;
  render(`steps_${k}`, `<path d="${arc(R_ARC, STEPS[0], sa)}" fill="none" stroke="url(#g)" stroke-width="6" stroke-linecap="round"/>${tip(sa, C.goldHi)}`, L_REGION);
  const ba = BATT[0] + ((BATT[1] - BATT[0]) * k) / ARC_STEPS;
  render(`batt_${k}`, `<path d="${arc(R_ARC, BATT[0], ba)}" fill="none" stroke="url(#g)" stroke-width="6" stroke-linecap="round"/>${tip(ba, C.goldHi)}`, R_REGION);
  if (k <= 6) render(`batt_low_${k}`, `<path d="${arc(R_ARC, BATT[0], ba)}" fill="none" stroke="${C.crimson}" stroke-width="6" stroke-linecap="round"/>${tip(ba, C.crimson)}`, R_REGION);
}

// ---------- Icons ----------
render('icon_steps', `<g fill="${C.gold}"><ellipse cx="9" cy="9" rx="4" ry="6"/><ellipse cx="9" cy="18" rx="3" ry="2.4"/><ellipse cx="16" cy="5" rx="3.6" ry="5.4"/><ellipse cx="16" cy="13.5" rx="2.7" ry="2.2"/></g>`, [0, 0, 22, 22]);
// Vigil lamp body (the flame and glow are separate so they can move).
render('lamp_body', `<path d="M4,13 Q4,22 12,23 Q20,22 20,13 Z" fill="${C.crimson}" stroke="${C.gold}" stroke-width="1"/><path d="M6,14.5 Q7,19 10,20.5" fill="none" stroke="#ff8a7a" stroke-width="1" opacity="0.6"/><rect x="3" y="11.5" width="18" height="2.4" rx="1" fill="${C.gold}"/>`, [0, 0, 24, 24]);
render('flame', `<defs><radialGradient id="fl" cx="0.5" cy="0.75" r="0.7"><stop offset="0" stop-color="#fff6d8"/><stop offset="0.4" stop-color="#ffd27a"/><stop offset="1" stop-color="#e0702a"/></radialGradient></defs>
<path d="M6,0.5 C8.5,4 9.6,6.8 9.2,8.8 C8.8,10.6 3.2,10.6 2.8,8.8 C2.4,6.8 3.5,4 6,0.5 Z" fill="url(#fl)"/>`, [0, 0, 12, 12]);
render('glow', `<circle cx="20" cy="20" r="14" fill="#ffb84d" opacity="0.45" filter="url(#softer)"/>`, [0, 0, 40, 40]);
// Heart, pulsed by the watch at your heart rate.
render('icon_heart', `<path d="M11,19 C4,13.5 1.5,10.5 1.5,7 C1.5,4.2 3.7,2.2 6.3,2.2 C8.2,2.2 9.9,3.3 11,5 C12.1,3.3 13.8,2.2 15.7,2.2 C18.3,2.2 20.5,4.2 20.5,7 C20.5,10.5 18,13.5 11,19 Z" fill="${C.crimson}"/><path d="M5,5.5 C5.5,4.5 6.5,4 7.5,4.1" fill="none" stroke="#ff9d92" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>`, [0, 0, 22, 22]);

// ---------- Feast and fast labels, shown on the line under the date ----------
const LABEL = [90, 344, 300, 28];
const label = (name, txt, color, fish = false) => {
  const size = txt.length > 20 ? 14 : 17;
  render(name, `<text x="240" y="364" font-size="${size}" fill="${color}" text-anchor="middle" letter-spacing="1.2">${txt}</text>${fish
    ? `<g transform="translate(${f(240 - txt.length * 5.6 - 18)} 358)"><path d="M-9,0 C-4,-6 5,-6 9,3 M-9,0 C-4,6 5,6 9,-3" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/></g>` : ''}`, LABEL);
};
export const FEASTS = {
  holy_friday: 'HOLY FRIDAY', pascha: 'CHRIST IS RISEN', palm: 'PALM SUNDAY', ascension: 'ASCENSION', pentecost: 'PENTECOST',
  nativity: 'NATIVITY OF CHRIST', theophany: 'THEOPHANY', meeting: 'MEETING OF THE LORD', annunciation: 'ANNUNCIATION',
  transfiguration: 'TRANSFIGURATION', dormition: 'DORMITION OF THE THEOTOKOS', theotokos_birth: 'NATIVITY OF THE THEOTOKOS',
  exaltation: 'EXALTATION OF THE CROSS', entrance: 'ENTRANCE OF THE THEOTOKOS', synaxis: 'SYNAXIS OF THE ARCHANGELS',
};
for (const [k, t] of Object.entries(FEASTS)) label(`lbl_${k}`, t, C.crimson);
label('lbl_fast', 'FAST DAY', C.goldLo, true);

// ---------- Prayer to St Michael (Pope Leo XIII, public domain): tap the cross to page through ----------
const PRAYER = [
  'Saint Michael the Archangel, defend us in battle. Be our protection against the wickedness and snares of the devil.',
  'May God rebuke him, we humbly pray; and do thou, O Prince of the heavenly host, by the power of God,',
  'thrust into hell Satan and all the evil spirits, who prowl about the world seeking the ruin of souls. Amen.',
];
const PANEL = [126, 44, 228, 324];
function wrap(str, max) {
  const lines = []; let line = '';
  for (const w of str.split(' ')) { if ((line + ' ' + w).trim().length > max) { lines.push(line); line = w; } else line = (line + ' ' + w).trim(); }
  return [...lines, line];
}
PRAYER.forEach((para, i) => {
  const lines = wrap(para, 19);
  const y0 = 148 + (8 - lines.length) * 11;
  const footer = i < PRAYER.length - 1 ? `TAP · ${i + 1} OF ${PRAYER.length}` : 'TAP TO CLOSE';
  const page = `<rect x="${PANEL[0] + 2}" y="${PANEL[1] + 2}" width="${PANEL[2] - 4}" height="${PANEL[3] - 4}" rx="26" fill="#000" fill-opacity="0.96" stroke="url(#g)" stroke-width="1.4"/>
<rect x="${PANEL[0] + 8}" y="${PANEL[1] + 8}" width="${PANEL[2] - 16}" height="${PANEL[3] - 16}" rx="20" fill="none" stroke="${C.goldLo}" stroke-width="0.7"/>
<g transform="translate(240 82)"><rect x="-2" y="-14" width="4" height="28" fill="url(#g)"/><rect x="-9" y="-7" width="18" height="3.4" fill="url(#g)"/><rect x="-6" y="-11.5" width="12" height="2.4" fill="url(#g)"/><polygon points="-7,6 7,9.5 7,11.5 -7,8" fill="url(#g)"/></g>
<text x="240" y="122" font-size="12" fill="${C.gold}" text-anchor="middle" letter-spacing="2">PRAYER TO ST MICHAEL</text>
<g font-size="17.5" fill="${C.cream}" text-anchor="middle">${lines.map((l, j) => `<text x="240" y="${y0 + j * 23}">${l}</text>`).join('')}</g>
<text x="240" y="350" font-size="11" fill="${C.goldLo}" text-anchor="middle" letter-spacing="2">${footer}</text>`;
  // Two frames per page (faded, then full) so the watch plays a short fade-in rather than a zero-frame animation.
  render(`prayer_${i + 1}_a`, `<g opacity="0.45">${page}</g>`, PANEL);
  render(`prayer_${i + 1}`, page, PANEL);
});
render('prayer_0', '', PANEL); // closed: nothing drawn

// ---------- Second pearl with a fading comet trail, riding the ring ----------
let comet = '';
for (let i = 14; i >= 1; i--) { const [x, y] = polar(R_RING, -i * 1.8); comet += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(3.6 - i * 0.2)}" fill="${C.goldHi}" opacity="${f(0.5 * (1 - i / 15))}"/>`; }
render('pearl', `<defs><radialGradient id="p" cx="0.38" cy="0.35" r="0.7"><stop offset="0" stop-color="#fffaf0"/><stop offset="0.5" stop-color="#e9dcbc"/><stop offset="1" stop-color="#8f784a"/></radialGradient></defs>
${comet}<circle cx="240" cy="${240 - R_RING}" r="6" fill="${C.goldHi}" opacity="0.35" filter="url(#soft)"/><circle cx="240" cy="${240 - R_RING}" r="4" fill="url(#p)"/>`, [150, 26, 96, 214]);

// ---------- Always-on: outlines only, dim gold ----------
render('ambient', `<circle cx="240" cy="240" r="${R_RING}" fill="none" stroke="${C.dimLine}" stroke-width="1"/>` + crossShapes(`fill="none" stroke="${C.dim}" stroke-width="1.4"`) + letters(C.dimLine));
render('tap', '', [0, 0, 1, 1]);
writeFileSync('art/placements.json', JSON.stringify(placements, null, 1));

// ---------- Picker preview and mockups (time and text drawn here the way the watch draws them) ----------
const P = placements;
const layer = (n, x = P[n].x, y = P[n].y, extra = '') => `<image href="data:image/png;base64,${readFileSync(`${OUT}/${n}.png`).toString('base64')}" x="${x}" y="${y}" width="${P[n].w}" height="${P[n].h}" ${extra}/>`;
function mock(file, { time = '10:08', day = 'FRIDAY', date = 'DECEMBER 4', prayer = 0, sunday = false, steps = 18, batt = 30, hr = 72, stepCount = '4210', battPct = 76, lbl = null, ambient = false, shine = null, rot = 0, sec = 0 } = {}) {
  const body = ambient
    ? `<g transform="translate(2 -2)">${layer('ambient')}<text x="240" y="262" font-size="104" fill="#7a5e26" text-anchor="middle">${time}</text></g>`
    : `<g transform="rotate(${rot} 240 240)">${layer('rosette')}</g>${layer('base')}${layer(`steps_${steps}`)}${layer(`batt_${batt}`)}${layer('cross')}${shine !== null ? layer(`shine_${shine}`) : ''}${lbl ? layer(lbl) : ''}
<g transform="rotate(${sec} 240 240)">${layer('pearl')}</g>
<text x="240" y="262" font-size="104" fill="${C.cream}" text-anchor="middle">${time}</text>
<text x="240" y="308" font-size="24" fill="${sunday ? C.crimson : C.gold}" text-anchor="middle" letter-spacing="2">${day}</text>
<text x="240" y="336" font-size="20" fill="${C.cream}" text-anchor="middle" letter-spacing="1">${date}</text>
${layer('icon_steps', 75, 210)}<text x="86" y="254" font-size="20" fill="${C.cream}" text-anchor="middle">${stepCount}</text>
${layer('glow', 374, 191)}${layer('flame', 388, 199)}${layer('lamp_body', 382, 202)}<text x="394" y="254" font-size="20" fill="${C.cream}" text-anchor="middle">${battPct}%</text>
${layer('icon_heart', 206, 381)}<text x="232" y="400" font-size="24" fill="${C.cream}">${hr}</text>${prayer ? layer(`prayer_${prayer}`) : ''}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" font-family="GFS Didot"><rect width="480" height="480" fill="#000"/>${body}</svg>`;
  writeFileSync(file, new Resvg(svg, { font: { fontFiles: [FONT], loadSystemFonts: false, defaultFontFamily: 'GFS Didot' } }).render().asPng());
}
mock(`${OUT}/preview.png`);
if (process.argv[2]) {
  const d = process.argv[2];
  mock(`${d}/od_active.png`, { lbl: 'lbl_fast', shine: 7, rot: 20, sec: 120 });
  mock(`${d}/od_feast.png`, { time: '9:41', day: 'SUNDAY', date: 'DECEMBER 25', sunday: true, lbl: 'lbl_nativity' });
  for (const p of [1, 2, 3]) mock(`${d}/od_prayer${p}.png`, { prayer: p });
  mock(`${d}/od_ambient.png`, { ambient: true });
  // Shimmer strip: every other frame side by side.
  const frames = [0, 2, 4, 6, 8, 10, 12, 14];
  const strip = `<svg xmlns="http://www.w3.org/2000/svg" width="${frames.length * 116}" height="128"><rect width="100%" height="100%" fill="#000"/>${frames.map((k, i) => `<g transform="translate(${i * 116 - 186 + 4} ${-38 + 4})">${layer('cross')}${layer(`shine_${k}`)}</g>`).join('')}</svg>`;
  writeFileSync(`${d}/od_shine.png`, new Resvg(strip).render().asPng());
}
console.log(`rendered ${Object.keys(placements).length} images`);
