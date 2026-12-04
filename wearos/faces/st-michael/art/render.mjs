// Renders every watch face layer at the Pixel Watch 5's native 480x480.
// All artwork is designed on a 450-unit canvas and scaled by S = 480/450.
// Usage: node art/render.mjs   (run from the project folder)
//   add --debug to also write art/debug_halo.png with the halo guide circle.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { FEASTS, TOKENS } from '../../../shared/calendar.mjs';

const OUT = 'res/drawable-nodpi';
mkdirSync(OUT, { recursive: true });
const S = 480 / 450;
const font = 'res/font/gfs_didot.ttf';
const P = JSON.parse(readFileSync('art/icon_placement.json', 'utf8'));
const T = TOKENS.color;
const GOLD = T.goldText;

function svgDoc(body, vx = 0, vy = 0, vw = 450, vh = 450) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${vw}" height="${vh}" viewBox="${vx} ${vy} ${vw} ${vh}" font-family="GFS Didot">${body}</svg>`;
}
// Renders a region of the 450 canvas; returns its placement in 480 units for watchface.xml.
const placements = {};
function render(name, body, region = [0, 0, 450, 450]) {
  const [x, y, w, h] = region;
  const pw = Math.round(w * S);
  const png = new Resvg(svgDoc(body, x, y, w, h), {
    fitTo: { mode: 'width', value: pw },
    font: { fontFiles: [font], loadSystemFonts: false, defaultFontFamily: 'GFS Didot' },
  }).render().asPng();
  writeFileSync(`${OUT}/${name}.png`, png);
  placements[name] = { x: Math.round(x * S), y: Math.round(y * S), w: pw, h: Math.round(h * S) };
  console.log(`${name}.png  ${png.length} bytes  @ ${JSON.stringify(placements[name])}`);
}
const polar = (r, deg) => [225 + r * Math.sin((deg * Math.PI) / 180), 225 - r * Math.cos((deg * Math.PI) / 180)];
const f = (n) => n.toFixed(1);

// ---------- Icon field, one per lighting ----------
const fieldDefs = `<defs><clipPath id="field"><circle cx="225" cy="225" r="190"/></clipPath>
<radialGradient id="vig" cx="225" cy="225" r="190" gradientUnits="userSpaceOnUse">
<stop offset="0.72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a0f02" stop-opacity="0.55"/></radialGradient></defs>`;
// Average color of the painting's top strip, used as the backing above it so the join is invisible.
function topColor(src) {
  const img = `data:image/png;base64,${readFileSync(src).toString('base64')}`;
  const strip = new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="4" viewBox="0 0 64 4" preserveAspectRatio="none">
<image href="${img}" x="-16" y="0" width="96" height="96" preserveAspectRatio="none"/></svg>`).render();
  const px = strip.pixels; let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < px.length; i += 4) { r += px[i]; g += px[i + 1]; b += px[i + 2]; n++; }
  return '#' + [r, g, b].map((v) => Math.round(v / n).toString(16).padStart(2, '0')).join('');
}
const field = (src, backing, overlay = '') => `${fieldDefs}<defs>
<linearGradient id="fadeTop" x1="0" y1="${P.y}" x2="0" y2="${P.y + 28}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>
<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="450" height="450"><rect x="0" y="${P.y}" width="450" height="${P.h}" fill="url(#fadeTop)"/></mask></defs>
<g clip-path="url(#field)">
<circle cx="225" cy="225" r="190" fill="${backing}"/>
<image href="data:image/png;base64,${readFileSync(src).toString('base64')}" x="${P.x}" y="${P.y}" width="${P.w}" height="${P.h}" preserveAspectRatio="none" mask="url(#m)"/>
${overlay}
<circle cx="225" cy="225" r="190" fill="url(#vig)"/></g>`;
for (const k of ['day', 'dawn', 'vespers', 'night']) {
  const backing = topColor(`art/icon_${k}.png`);
  console.log(`backing for ${k}: ${backing}`);
  render(`field_${k}`, field(`art/icon_${k}.png`, backing));
}
// Contest (high heart rate): sword-raised painting with holy fire rising from below.
const fire = `<defs><linearGradient id="fire" x1="0" y1="415" x2="0" y2="200" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#ff5a14" stop-opacity="0.55"/><stop offset="0.5" stop-color="#ff8a2a" stop-opacity="0.18"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></linearGradient></defs>
<rect x="0" y="200" width="450" height="250" fill="url(#fire)"/>`;
render('field_contest', field('art/icon_contest.png', topColor('art/icon_contest.png'), fire));

// ---------- Bezel (lapis, or crimson on feasts) with numerals, inscription and cartouche ----------
function bezel(c1, c2) {
  let s = `<defs>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.goldHi}"/><stop offset="0.45" stop-color="${T.gold}"/><stop offset="1" stop-color="${T.goldLo}"/></linearGradient>
<radialGradient id="ring" cx="225" cy="200" r="225" gradientUnits="userSpaceOnUse"><stop offset="0.8" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
<path id="arcL" d="M${f(polar(176, -80)[0])},${f(polar(176, -80)[1])} A176,176 0 0,1 ${f(polar(176, -9)[0])},${f(polar(176, -9)[1])}"/>
<path id="arcR" d="M${f(polar(176, 9)[0])},${f(polar(176, 9)[1])} A176,176 0 0,1 ${f(polar(176, 80)[0])},${f(polar(176, 80)[1])}"/>
</defs>
<path fill-rule="evenodd" fill="url(#ring)" d="M225,0 A225,225 0 1,1 224.99,0 Z M225,33 A192,192 0 1,0 225.01,33 Z"/>
<circle cx="225" cy="225" r="222.5" fill="none" stroke="url(#gold)" stroke-width="3"/>
<circle cx="225" cy="225" r="217" fill="none" stroke="${T.gold}" stroke-width="0.8"/>
<circle cx="225" cy="225" r="193" fill="none" stroke="url(#gold)" stroke-width="4"/>
<circle cx="225" cy="225" r="188" fill="none" stroke="${T.crimson}" stroke-width="1.5"/>
<g font-size="20" fill="${GOLD}" text-anchor="middle" stroke="${T.lapisDeep}" stroke-width="2" paint-order="stroke">`;
  ['ΙΒ', 'Α', 'Β', 'Γ', 'Δ', 'Ε', 'ϛ', 'Ζ', 'Η', 'Θ', 'Ι', 'ΙΑ'].forEach((n, k) => {
    const [x, y] = polar(205, k * 30);
    s += `<text x="${f(x)}" y="${f(y + 7)}">${n}</text>`;
  });
  s += '</g>';
  for (let k = 0; k < 12; k++) {
    const [x, y] = polar(205, k * 30 + 15);
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="3" fill="#f3ead2" stroke="#8a6420" stroke-width="0.6"/>`;
    for (const off of [-7.5, 7.5]) {
      const [px, py] = polar(205, k * 30 + 15 + off);
      s += `<rect x="${f(px - 1.6)}" y="${f(py - 1.6)}" width="3.2" height="3.2" fill="#b3261e" transform="rotate(45 ${f(px)} ${f(py)})"/>`;
    }
  }
  s += `<g font-size="15" fill="${T.festal}" letter-spacing="1.2" stroke="${T.cream}" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round">
<text><textPath href="#arcL" startOffset="100%" text-anchor="end">Ο ΑΡΧΑΓΓΕΛΟΣ</textPath></text>
<text><textPath href="#arcR" startOffset="0%" text-anchor="start">ΜΙΧΑΗΛ</textPath></text></g>
<rect x="139" y="311" width="172" height="76" rx="7" fill="${T.ink}" fill-opacity="0.92" stroke="url(#gold)" stroke-width="2.5"/>
<rect x="144" y="316" width="162" height="66" rx="4" fill="none" stroke="${T.gold}" stroke-width="0.7"/>`;
  return s;
}
render('bezel', bezel(T.lapis, T.lapisDeep));
render('bezel_feast', bezel(T.festal, T.festalDeep));
render('bezel_mourning', bezel(T.mourning, T.mourningDeep));

// ---------- Gold-leaf gleam: a soft diagonal band of light, slid around by wrist tilt ----------
render('gleam', `<defs><linearGradient id="band" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#fff6d8" stop-opacity="0"/><stop offset="0.42" stop-color="#fff6d8" stop-opacity="0.07"/>
<stop offset="0.5" stop-color="#fffbe8" stop-opacity="0.2"/><stop offset="0.58" stop-color="#fff6d8" stop-opacity="0.07"/>
<stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></linearGradient>
<clipPath id="fc"><circle cx="225" cy="225" r="240"/></clipPath></defs>
<g clip-path="url(#fc)" transform="rotate(-32 225 225)">
<rect x="150" y="-200" width="150" height="850" fill="url(#band)"/>
<rect x="318" y="-200" width="40" height="850" fill="url(#band)" opacity="0.6"/></g>`);

// ---------- Hanging oil lamp (kandili), flame and glow ----------
// Six oil levels (0 = empty .. 5 = full) shown through the red glass; chosen by battery level.
const LAMP = [208, 30, 34, 58];
const BOWL = 'M212,62 Q212,78 225,81 Q238,78 238,62 Z';
for (let lvl = 0; lvl <= 5; lvl++) {
  const top = 81 - (lvl / 5) * 17.5;
  render(`lamp_${lvl}`, `<defs><radialGradient id="glass" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#ff6a4a"/><stop offset="0.6" stop-color="#b3261e"/><stop offset="1" stop-color="#5a0d0a"/></radialGradient>
<clipPath id="bowl"><path d="${BOWL}"/></clipPath>
<linearGradient id="oil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd46a"/><stop offset="1" stop-color="#c77a12"/></linearGradient></defs>
<g stroke="#d4ac52" stroke-width="0.8" fill="none"><path d="M225,33 L213,62 M225,33 L225,60 M225,33 L237,62"/></g>
<circle cx="225" cy="34" r="2" fill="none" stroke="#d4ac52" stroke-width="1"/>
<path d="${BOWL}" fill="url(#glass)" fill-opacity="0.55"/>
${lvl > 0 ? `<g clip-path="url(#bowl)"><rect x="210" y="${f(top)}" width="30" height="${f(82 - top)}" fill="url(#oil)" fill-opacity="0.9"/><rect x="210" y="${f(top)}" width="30" height="0.9" fill="#fff3c0" fill-opacity="0.9"/></g>` : ''}
<path d="${BOWL}" fill="#b3261e" fill-opacity="0.35" stroke="#8a6420" stroke-width="0.8"/>
<rect x="210.5" y="60" width="29" height="3.5" rx="1.2" fill="#e6c766" stroke="#8a6420" stroke-width="0.6"/>
<path d="M222,81 L225,87 L228,81 Z" fill="#d4ac52" stroke="#8a6420" stroke-width="0.5"/>`, LAMP);
}
// A drop of oil that falls into the lamp while charging (moved by the watch face).
render('drop', `<path d="M225,31.5 C226.6,34 227.6,35.6 227.6,36.8 C227.6,38.3 222.4,38.3 222.4,36.8 C222.4,35.6 223.4,34 225,31.5 Z" fill="#ffd46a" stroke="#a8701a" stroke-width="0.4"/>`, [221, 31, 8, 8]);
const FLAME = [219, 42, 12, 20];
render('flame', `<defs><radialGradient id="fl" cx="0.5" cy="0.75" r="0.7"><stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="#fff2a8"/><stop offset="0.75" stop-color="#ffb02e"/><stop offset="1" stop-color="#e2581b"/></radialGradient></defs>
<path d="M225,43 C228,49 231,54 230,57.5 C229.4,60.5 220.6,60.5 220,57.5 C219,54 222,49 225,43 Z" fill="url(#fl)"/>`, FLAME);
const GLOW = [195, 25, 60, 60];
render('glow', `<defs><radialGradient id="g" cx="225" cy="55" r="30" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.75"/><stop offset="0.4" stop-color="#ff9a3c" stop-opacity="0.25"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient></defs>
<circle cx="225" cy="55" r="30" fill="url(#g)"/>`, GLOW);

// ---------- Halo glint (rotates as a second hand around the halo) ----------
const H = P.halo; // { cx, cy, r } in 450 units
const GR = H.r + 8;
render('glint', `<defs><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>
<g filter="url(#b)" fill="none" stroke-linecap="round">
${[[14, 0.25, 6], [9, 0.5, 4.5], [5, 0.95, 3]].map(([deg, op, w]) => {
  const a = (d) => [H.cx + (H.r - 3) * Math.sin((d * Math.PI) / 180), H.cy - (H.r - 3) * Math.cos((d * Math.PI) / 180)];
  const [x1, y1] = a(-deg), [x2, y2] = a(deg);
  return `<path d="M${f(x1)},${f(y1)} A${H.r - 3},${H.r - 3} 0 0,1 ${f(x2)},${f(y2)}" stroke="#fff6d0" stroke-opacity="${op}" stroke-width="${w}"/>`;
}).join('\n')}</g>`, [H.cx - GR, H.cy - GR, GR * 2, GR * 2]);

// ---------- Steps: gold traces the visible halo rim (-100 to +100 degrees) toward the goal ----------
const haloArc = (to, color, width, op) => {
  const a = (d) => [H.cx + (H.r - 1) * Math.sin((d * Math.PI) / 180), H.cy - (H.r - 1) * Math.cos((d * Math.PI) / 180)];
  const [x1, y1] = a(-100), [x2, y2] = a(to);
  return `<path d="M${f(x1)},${f(y1)} A${H.r - 1},${H.r - 1} 0 ${to + 100 > 180 ? 1 : 0},1 ${f(x2)},${f(y2)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-opacity="${op}" stroke-linecap="round"/>`;
};
const GLINT_REGION = [H.cx - GR, H.cy - GR, GR * 2, GR * 2];
for (let k = 1; k <= 11; k++) {
  const to = -100 + (200 * k) / 12;
  render(`halo_steps_${k}`, haloArc(to, '#5a3b12', 4.2, 0.55) + haloArc(to, '#ffe9a0', 2.4, 1), GLINT_REGION);
}
render('halo_complete', `<defs><filter id="hb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter></defs>
<g filter="url(#hb)">${haloArc(100, '#ffd46a', 9, 0.55)}</g>${haloArc(100, '#5a3b12', 4.2, 0.55)}${haloArc(100, '#fff3c0', 2.6, 1)}`, GLINT_REGION);

// ---------- Second pearl (a bead running along the outer gold rim); red during contest ----------
for (const [name, c1, c2] of [['pearl', '#efe4c8', '#9c8450'], ['pearl_red', '#ff6a4a', '#7a1414']]) {
  render(name, `<defs><radialGradient id="p" cx="0.38" cy="0.35" r="0.7"><stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
<circle cx="225" cy="5.5" r="4" fill="url(#p)" stroke="#6e5622" stroke-width="0.5"/>`, [219, 0, 12, 225]);
}

// ---------- Gold medallion for the battery percentage (the number is drawn by the watch face) ----------
render('medallion', `<defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e3a1"/><stop offset="0.5" stop-color="#d4ac52"/><stop offset="1" stop-color="#8a6420"/></linearGradient></defs>
<circle cx="27" cy="278" r="14.5" fill="url(#mg)" stroke="#5a3b12" stroke-width="0.6"/>
<circle cx="27" cy="278" r="11.6" fill="#0d1b3e" stroke="#8a6420" stroke-width="0.6"/>`, [12, 263, 30, 30]);

// ---------- Red wax seal for unread notifications (the count is drawn by the watch face) ----------
render('seal', `<defs><radialGradient id="wax" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stop-color="#d9412e"/><stop offset="0.7" stop-color="#9e1c14"/><stop offset="1" stop-color="#5a0d0a"/></radialGradient></defs>
<path d="${Array.from({ length: 16 }, (_, i) => { const a = (i * 22.5 * Math.PI) / 180, r = i % 2 ? 12.2 : 13.4; return `${i ? 'L' : 'M'}${f(423 + r * Math.sin(a))},${f(278 - r * Math.cos(a))}`; }).join(' ')} Z" fill="url(#wax)" stroke="#4a0a07" stroke-width="0.6"/>
<circle cx="423" cy="278" r="9.2" fill="none" stroke="#f0b8a0" stroke-opacity="0.45" stroke-width="0.8"/>`, [409, 264, 28, 28]);

// ---------- Monday seraphs flanking the time ----------
function seraph(cx, cy) {
  let s = '';
  for (const [ang, d] of [[-35, 6.5], [35, 6.5], [-95, 7], [95, 7], [-150, 6.5], [150, 6.5]]) {
    s += `<ellipse cx="${cx}" cy="${cy - d}" rx="2.4" ry="5.6" fill="#e6c766" stroke="#8a6420" stroke-width="0.5" transform="rotate(${ang} ${cx} ${cy})"/>`;
  }
  return s + `<circle cx="${cx}" cy="${cy}" r="3.2" fill="#d9a978" stroke="#8a6420" stroke-width="0.5"/><circle cx="${cx}" cy="${cy}" r="1.1" fill="#b3261e"/>`;
}
render('seraphs', seraph(156, 349) + seraph(294, 349), [139, 330, 172, 40]);

// ---------- Wednesday and Friday fast days: an ichthys fish on each side of the time ----------
const fish = (cx, cy, dir) => `<g transform="translate(${cx} ${cy}) scale(${dir} 1)">
<path d="M-9,0 C-4,-7 5,-7 9,3.5 M-9,0 C-4,7 5,7 9,-3.5" fill="none" stroke="#e6c766" stroke-width="1.6" stroke-linecap="round"/>
<circle cx="-5" cy="-0.8" r="0.9" fill="#e6c766"/></g>`;
render('fish', fish(156, 349, -1) + fish(294, 349, 1), [139, 330, 172, 40]);

// ---------- Prayer-hour and feast names along the bottom of the field ----------
const LABEL = [70, 300, 310, 112];
const [lx1, ly1] = polar(181, -125), [lx2, ly2] = polar(181, 125);
const labelSvg = (text) => `<defs><path id="bot" d="M${f(lx1)},${f(ly1)} A181,181 0 0,0 ${f(lx2)},${f(ly2)}"/></defs>
<text font-size="13" fill="${GOLD}" letter-spacing="1.6" stroke="#1a0f02" stroke-width="3" paint-order="stroke" stroke-linejoin="round"><textPath href="#bot" startOffset="50%" text-anchor="middle">${text}</textPath></text>`;
const labels = {
  orthros: 'ΟΡΘΡΟΣ', third: 'ΩΡΑ ΤΡΙΤΗ', sixth: 'ΩΡΑ ΕΚΤΗ', ninth: 'ΩΡΑ ΕΝΑΤΗ',
  vespers: 'ΕΣΠΕΡΙΝΟΣ', compline: 'ΑΠΟΔΕΙΠΝΟΝ', midnight: 'ΜΕΣΟΝΥΚΤΙΚΟΝ',
  agon: 'ΑΓΩΝ', vigil: 'ΑΓΡΥΠΝΙΑ',
  // Feasts: the Greek names from the shared calendar (Orthodox Digital uses the English names of the same list).
  ...Object.fromEntries(FEASTS.map((fe) => [`f_${fe.id}`, fe.el])),
};
for (const [k, t] of Object.entries(labels)) render(`label_${k}`, labelSvg(t), LABEL);

// Settings icon (Western Pascha switch) and the transparent image behind tap areas.
render('icon_pascha', `<ellipse cx="225" cy="227" rx="14" ry="18" fill="${T.crimsonBright}" stroke="${T.gold}" stroke-width="1.5"/><path d="M225,217 V237 M218,224 H232" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>`, [201, 201, 48, 48]);
render('tap', '', [0, 0, 1, 1]);

// ---------- Always-on: dim gold monotone of the icon, lamp and ornaments ----------
const dimRing = (() => {
  let s = `<g font-size="20" fill="${T.ambientGold}" text-anchor="middle">`;
  ['ΙΒ', 'Α', 'Β', 'Γ', 'Δ', 'Ε', 'ϛ', 'Ζ', 'Η', 'Θ', 'Ι', 'ΙΑ'].forEach((n, k) => { const [x, y] = polar(205, k * 30); s += `<text x="${f(x)}" y="${f(y + 7)}">${n}</text>`; });
  s += '</g>';
  for (let k = 0; k < 12; k++) { const [x, y] = polar(205, k * 30 + 15); s += `<circle cx="${f(x)}" cy="${f(y)}" r="2.6" fill="none" stroke="${T.ambientGold}" stroke-width="0.8"/>`; }
  return s;
})();
render('face_ambient', `<defs><clipPath id="field"><circle cx="225" cy="225" r="190"/></clipPath>
<filter id="dim" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.081 0.272 0.027 0 0  0.064 0.215 0.022 0 0  0.030 0.100 0.010 0 0  0 0 0 1 0"/></filter>
<radialGradient id="fade" cx="225" cy="225" r="190" gradientUnits="userSpaceOnUse"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.85"/></radialGradient>
<path id="arcL" d="M${f(polar(176, -80)[0])},${f(polar(176, -80)[1])} A176,176 0 0,1 ${f(polar(176, -9)[0])},${f(polar(176, -9)[1])}"/>
<path id="arcR" d="M${f(polar(176, 9)[0])},${f(polar(176, 9)[1])} A176,176 0 0,1 ${f(polar(176, 80)[0])},${f(polar(176, 80)[1])}"/></defs>
<rect width="450" height="450" fill="#000"/>
<g clip-path="url(#field)"><circle cx="225" cy="225" r="190" fill="#362a14"/>
<image href="data:image/png;base64,${readFileSync('art/icon_day.png').toString('base64')}" x="${P.x}" y="${P.y}" width="${P.w}" height="${P.h}" preserveAspectRatio="none" filter="url(#dim)"/>
<circle cx="225" cy="225" r="190" fill="url(#fade)"/></g>
<circle cx="225" cy="225" r="192" fill="none" stroke="#7a5f26" stroke-width="1.5"/>
<circle cx="225" cy="225" r="221" fill="none" stroke="${T.ambientDim}" stroke-width="1"/>
${dimRing}
<g font-size="15" fill="${T.ambientGold}" letter-spacing="1.2"><text><textPath href="#arcL" startOffset="100%" text-anchor="end">Ο ΑΡΧΑΓΓΕΛΟΣ</textPath></text><text><textPath href="#arcR" startOffset="0%" text-anchor="start">ΜΙΧΑΗΛ</textPath></text></g>
<g stroke="#5c471c" stroke-width="0.8" fill="none"><path d="M225,33 L213,62 M225,33 L225,60 M225,33 L237,62"/></g>
<path d="M212,62 Q212,78 225,81 Q238,78 238,62 Z" fill="#2a0806" stroke="#5c471c" stroke-width="0.8"/>
<path d="M225,46 C227,50 229,54 228.5,57 C228,59.5 222,59.5 221.5,57 C221,54 223,50 225,46 Z" fill="#8a5a1a"/>
<rect x="139" y="311" width="172" height="76" rx="7" fill="#000" stroke="#7a5f26" stroke-width="1.5"/>`);

// ---------- Picker preview: daytime face with a sample time ----------
const b64 = (n) => `data:image/png;base64,${readFileSync(`${OUT}/${n}.png`).toString('base64')}`;
const layer = (n) => { const p = placements[n]; return `<image href="${b64(n)}" x="${p.x / S}" y="${p.y / S}" width="${p.w / S}" height="${p.h / S}"/>`; };
render('preview', ['field_day', 'glow', 'halo_steps_7', 'bezel', 'lamp_4', 'flame', 'label_third', 'pearl'].map(layer).join('') +
  `<text x="225" y="356" font-size="42" fill="${GOLD}" text-anchor="middle" letter-spacing="1">10:08</text>
<text x="225" y="377" font-size="17" fill="#f3ead2" text-anchor="middle">Sat 29 Nov</text>`);

writeFileSync('art/placements.json', JSON.stringify(placements, null, 1));

if (process.argv.includes('--debug')) {
  writeFileSync('art/debug_halo.png', new Resvg(svgDoc(field('art/icon_day.png', '#b88a3a') +
    `<circle cx="${H.cx}" cy="${H.cy}" r="${H.r}" fill="none" stroke="#00ff66" stroke-width="1.5"/>`), { fitTo: { mode: 'width', value: 450 } }).render().asPng());
}
