// Pixel Wayfarer: draws every layer as pixel art on a 120x120 logical grid, 4 screen pixels per logical pixel.
// Usage: node art/render.mjs   (run from the project folder). Also writes art/placements.json and mockups.
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const OUT = 'res/drawable-nodpi';
mkdirSync(OUT, { recursive: true });

// ---------- Design tokens (documented in DESIGN.md; build-xml.mjs reads the same file) ----------
const TOKENS = JSON.parse(readFileSync('art/tokens.json', 'utf8'));
const { color: C, grid: G } = TOKENS;
const U = G.unit;
const placements = {};

function render(name, body, [x, y, w, h] = [0, 0, 120, 120]) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * U}" height="${h * U}" viewBox="${x} ${y} ${w} ${h}" shape-rendering="crispEdges">${body}</svg>`;
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: w * U } }).render().asPng();
  writeFileSync(`${OUT}/${name}.png`, png);
  placements[name] = { x: x * U, y: y * U, w: w * U, h: h * U };
}
const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
// Draws a sprite from text rows; each character maps to a palette color ('.' is transparent). Merges horizontal runs.
function sprite(rows, pal, ox = 0, oy = 0) {
  let s = '';
  rows.forEach((r, j) => {
    let i = 0;
    while (i < r.length) {
      const ch = r[i];
      if (!pal[ch]) { i++; continue; }
      let k = i; while (k < r.length && r[k] === ch) k++;
      s += rect(ox + i, oy + j, k - i, 1, pal[ch]); i = k;
    }
  });
  return s;
}
const hex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
const shade = (c, [r, g, b]) => `#${hex(parseInt(c.slice(1, 3), 16) * r)}${hex(parseInt(c.slice(3, 5), 16) * g)}${hex(parseInt(c.slice(5, 7), 16) * b)}`;
const mix = (a, b, t) => `#${[1, 3, 5].map((i) => hex(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)).join('')}`;

// ---------- 5x7 pixel font (original) ----------
const FONT = {
  0: [' ### ', '#   #', '#  ##', '# # #', '##  #', '#   #', ' ### '], 1: ['  #  ', ' ##  ', '  #  ', '  #  ', '  #  ', '  #  ', ' ### '],
  2: [' ### ', '#   #', '    #', '   # ', '  #  ', ' #   ', '#####'], 3: ['#####', '   # ', '  #  ', '   # ', '    #', '#   #', ' ### '],
  4: ['   # ', '  ## ', ' # # ', '#  # ', '#####', '   # ', '   # '], 5: ['#####', '#    ', '#### ', '    #', '    #', '#   #', ' ### '],
  6: ['  ## ', ' #   ', '#    ', '#### ', '#   #', '#   #', ' ### '], 7: ['#####', '    #', '   # ', '  #  ', ' #   ', ' #   ', ' #   '],
  8: [' ### ', '#   #', '#   #', ' ### ', '#   #', '#   #', ' ### '], 9: [' ### ', '#   #', '#   #', ' ####', '    #', '   # ', ' ##  '],
  A: [' ### ', '#   #', '#   #', '#####', '#   #', '#   #', '#   #'], B: ['#### ', '#   #', '#   #', '#### ', '#   #', '#   #', '#### '],
  D: ['#### ', '#   #', '#   #', '#   #', '#   #', '#   #', '#### '], E: ['#####', '#    ', '#    ', '#### ', '#    ', '#    ', '#####'],
  F: ['#####', '#    ', '#    ', '#### ', '#    ', '#    ', '#    '], H: ['#   #', '#   #', '#   #', '#####', '#   #', '#   #', '#   #'],
  I: [' ### ', '  #  ', '  #  ', '  #  ', '  #  ', '  #  ', ' ### '], L: ['#    ', '#    ', '#    ', '#    ', '#    ', '#    ', '#####'],
  M: ['#   #', '## ##', '# # #', '# # #', '#   #', '#   #', '#   #'], N: ['#   #', '#   #', '##  #', '# # #', '#  ##', '#   #', '#   #'],
  O: [' ### ', '#   #', '#   #', '#   #', '#   #', '#   #', ' ### '], P: ['#### ', '#   #', '#   #', '#### ', '#    ', '#    ', '#    '],
  R: ['#### ', '#   #', '#   #', '#### ', '# #  ', '#  # ', '#   #'], S: [' ####', '#    ', '#    ', ' ### ', '    #', '    #', '#### '],
  T: ['#####', '  #  ', '  #  ', '  #  ', '  #  ', '  #  ', '  #  '], U: ['#   #', '#   #', '#   #', '#   #', '#   #', '#   #', ' ### '],
  V: ['#   #', '#   #', '#   #', '#   #', '#   #', ' # # ', '  #  '], W: ['#   #', '#   #', '#   #', '# # #', '# # #', '# # #', ' # # '],
  X: ['#   #', '#   #', ' # # ', '  #  ', ' # # ', '#   #', '#   #'], Z: ['#####', '    #', '   # ', '  #  ', ' #   ', '#    ', '#####'],
  '!': ['  #  ', '  #  ', '  #  ', '  #  ', '  #  ', '     ', '  #  '], '+': ['     ', '  #  ', '  #  ', '#####', '  #  ', '  #  ', '     '],
};
function glyph(ch, x, y, color, sc = 1) {
  const g = FONT[ch]; if (!g) return '';
  let s = '';
  g.forEach((row, j) => [...row].forEach((c, i) => { if (c === '#') s += rect(x + i * sc, y + j * sc, sc, sc, color); }));
  return s;
}
function text(str, x, y, color, sc = 1, shadow) {
  let s = '', cx = x;
  for (const ch of str) {
    if (ch === ' ') { cx += 4 * sc; continue; }
    if (shadow) s += glyph(ch, cx + sc, y + sc, shadow, sc);
    s += glyph(ch, cx, y, color, sc); cx += 6 * sc;
  }
  return s;
}

// ---------- Times of day ----------
const PERIODS = {
  dawn: { sky: ['#2c3e7a', '#f4a26b'], tint: [1.0, 0.86, 0.82] },
  day: { sky: ['#3a7fd0', '#a6dcf7'], tint: [1, 1, 1] },
  dusk: { sky: ['#1f2350', '#e07a5f'], tint: [0.85, 0.66, 0.72] },
  night: { sky: ['#060a1f', '#1c2754'], tint: [0.34, 0.4, 0.62] },
};
// Deterministic pseudo-random numbers so the art is the same on every render.
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

for (const [p, { sky, tint }] of Object.entries(PERIODS)) {
  // Sky in flat bands, like old consoles.
  let s = '';
  for (let b = 0; b < 8; b++) s += rect(0, b * 11, 120, 11, mix(sky[0], sky[1], b / 7));
  render(`sky_${p}`, s, [0, 0, 120, 88]);

  // Far mountains (wider than the screen so tilt can slide them).
  seed = 11; let m = '';
  for (let x = -10; x < 130; x++) {
    const h = 14 + Math.round(9 * Math.abs(Math.sin((x + 6) / 11)) + 5 * Math.abs(Math.sin((x + 2) / 5.3)));
    const top = 72 - h;
    m += rect(x, top, 1, 72 - top, shade('#5b6c8f', tint));
    if (h > 24) m += rect(x, top, 1, 2, shade('#e8eef7', tint));
  }
  render(`mountains_${p}`, m, [-10, 40, 140, 32]);

  // Rolling hills.
  let hl = '';
  for (let x = -10; x < 130; x++) {
    const top = 70 - Math.round(6 + 4 * Math.sin(x / 9) + 2 * Math.sin(x / 3.7));
    hl += rect(x, top, 1, 86 - top, shade('#3f8f4f', tint));
    hl += rect(x, top, 1, 1, shade('#62b86e', tint));
  }
  render(`hills_${p}`, hl, [-10, 58, 140, 28]);

  // Ground: grass edge with tufts and a dirt path, repeating every 8 pixels so it can scroll seamlessly.
  let g = '';
  for (let x = 0; x < 136; x++) {
    const t = x % 8;
    g += rect(x, 82, 1, 2, shade(t === 2 || t === 5 ? '#74c69d' : '#52b788', tint));
    if (t === 3) g += rect(x, 81, 1, 1, shade('#52b788', tint));
    g += rect(x, 84, 1, 1, shade('#2d6a4f', tint));
    g += rect(x, 85, 1, 35, shade('#8d6e4f', tint));
    if (t === 1) g += rect(x, 88, 1, 1, shade('#7a5c3e', tint));
    if (t === 5) g += rect(x, 92, 1, 1, shade('#a3815f', tint));
    if (t === 6) g += rect(x, 96, 1, 1, shade('#7a5c3e', tint));
  }
  render(`ground_${p}`, g, [0, 81, 136, 39]);

  // Landmark on the right shows how far the hero has travelled today (by level):
  // 0 home cottage (LV 1-3), 1 pine forest (LV 4-6), 2 castle (LV 7-9), 3 summit banner (LV 10+).
  const sh = (c) => shade(c, tint);
  const lit = p === 'night' || p === 'dusk' ? '#ffd166' : sh('#3d5a80');
  const LM = [86, 48, 31, 38];
  // Cottage
  let lm = rect(93, 72, 18, 14, sh('#d9b48f')) + rect(93, 72, 1, 14, sh('#b08a66')) + rect(110, 72, 1, 14, sh('#b08a66'));
  for (let i = 0; i < 9; i++) lm += rect(92 + i, 71 - i, 20 - 2 * i, 1, sh(i % 2 ? '#c4553d' : '#a8452f'));
  lm += rect(99, 78, 5, 8, sh('#6b4226')) + rect(105, 75, 4, 4, lit) + rect(95, 75, 3, 4, lit) + rect(106, 62, 3, 6, sh('#7a5c3e'));
  render(`landmark_0_${p}`, lm, LM);
  // Pine forest
  const pine = (x, base, h) => { let s = rect(x - 1, base - 3, 2, 3, sh('#6b4226')); for (let i = 0; i < h; i++) { const w = 1 + Math.floor((i % 5) * 0.9) + Math.floor(i / 5) * 2; s += rect(x - w, base - h - 3 + i, w * 2, 1, sh(i % 5 === 0 ? '#74c69d' : '#2d6a4f')); } return s; };
  render(`landmark_1_${p}`, pine(96, 86, 20) + pine(107, 86, 15) + pine(112, 86, 11), LM);
  // Castle
  let cs = rect(90, 66, 24, 20, sh('#9aa3b5')) + rect(88, 60, 7, 26, sh('#aab3c5')) + rect(109, 60, 7, 26, sh('#aab3c5'));
  for (const x of [88, 92, 109, 113]) cs += rect(x, 58, 2, 2, sh('#aab3c5'));
  for (const x of [91, 95, 99, 103, 107]) cs += rect(x, 64, 2, 2, sh('#9aa3b5'));
  cs += rect(99, 76, 6, 10, sh('#3d3a4a')) + rect(100, 75, 4, 1, sh('#3d3a4a')) + rect(90, 66, 24, 1, sh('#7d869a')) + rect(90, 70, 3, 3, lit) + rect(111, 70, 3, 3, lit);
  cs += rect(91, 50, 1, 8, sh('#4a4e69')) + rect(92, 50, 5, 3, sh('#e63946'));
  render(`landmark_2_${p}`, cs, LM);
  // Summit: a rocky peak with the hero's banner planted on top
  let sm = '';
  for (let x = 0; x < 30; x++) { const top = 60 + Math.round(Math.abs(x - 13) * 1.4); sm += rect(87 + x, top, 1, 86 - top, sh(x < 13 ? '#a3a9b8' : '#7d8597')); if (top < 66) sm += rect(87 + x, top, 1, 2, sh('#eef2f7')); }
  sm += rect(100, 46, 1, 15, sh('#6b4226')) + rect(101, 46, 7, 5, '#2a9d8f') + rect(101, 51, 4, 1, '#1f6f68') + rect(103, 47, 2, 2, '#ffd166');
  render(`landmark_3_${p}`, sm, LM);

  // Drifting cloud (not at night).
  if (p !== 'night') {
    const cl = sprite(['......WWWW..........', '....WWWWWWWW..WWW...', '..WWWWWWWWWWWWWWWWW.', '.WWWWWWWWWWWWWWWWWWW', 'wwwwwwwwwwwwwwwwwwww'],
      { W: shade('#ffffff', tint), w: shade('#d6e4f0', tint) });
    render(`cloud_${p}`, cl, [0, 0, 20, 5]);
  }
}

// Stars that twinkle (two frames) for the night sky.
seed = 3; const stars = Array.from({ length: 34 }, () => [Math.floor(rnd() * 120), Math.floor(rnd() * 56), rnd()]);
for (const f of [0, 1]) {
  render(`stars_${f}`, stars.map(([x, y, r], i) => (r > 0.8 && (i + f) % 2 === 0) ? rect(x - 1, y, 3, 1, '#fff6c8') + rect(x, y - 1, 1, 3, '#fff6c8')
    : ((i + f) % 3 === 0 ? '' : rect(x, y, 1, 1, r > 0.5 ? '#ffffff' : '#9fb3d9'))).join(''), [0, 0, 120, 60]);
}
render('sun', sprite(['..YYYY..', '.YyyyyY.', 'YyyyyyyY', 'YyyyyyyY', 'YyyyyyyY', 'YyyyyyyY', '.YyyyyY.', '..YYYY..'], { Y: '#f4a261', y: '#ffd166' }), [0, 0, 8, 8]);
render('moon', sprite(['..MMMM..', '.MMMMs..', 'MMMMs...', 'MMMs....', 'MMMs....', 'MMMMs...', '.MMMMs..', '..MMMM..'], { M: '#f1f1e6', s: '#c9c9bd' }), [0, 0, 8, 8]);

// ---------- Hero (original design: teal-hooded wayfarer with a red tunic) ----------
const HP = { K: '#1a1c2c', H: '#2a9d8f', h: '#1f6f68', S: '#f2c38b', s: '#c98f5e', C: '#e76f51', c: '#a8452f', B: '#6b4226', P: '#3d5a80', W: '#e8eef2', w: '#9fb3c2', G: '#f4c542', Z: '#bde0fe' };
const idle0 = [
  '................', '.....KKKKK......', '....KHHHHHK.....', '...KHHHHHHHK....', '...KHhSSSSSK....', '...KhSSSKSSK....',
  '...KhSSSSSsK....', '....KKSSSsK.....', '...KCCCCCCCK....', '..KCcCCCCCCKK...', '..KcKCBGBCKSK...', '...K.KCCCCKK....',
  '....KPPKPPK.....', '....KPPKPPK.....', '....KBBKBBK.....', '....KKKKKKK.....'];
const set = (rows, x, y, ch) => { rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1); };
const idle1 = ['................', ...idle0.slice(0, 7), ...idle0.slice(8)];
const walk0 = [...idle0.slice(0, 12), '...KPPK.KPPK....', '..KPPK...KPPK...', '..KBBK...KBBK...', '..KKK.....KKK...'];
const walk1 = [...idle1.slice(0, 12), '....KPPKPPK.....', '.....KPPPK......', '.....KBBBK......', '.....KKKKK......'];
const battle0 = idle0.map((r) => r);
for (let y = 1; y <= 8; y++) { set(battle0, 12, y, 'W'); set(battle0, 13, y, 'w'); }
set(battle0, 12, 0, 'K'); set(battle0, 11, 9, 'G'); set(battle0, 12, 9, 'G'); set(battle0, 13, 9, 'G'); set(battle0, 12, 10, 'S');
const battle1 = walk0.map((r) => r);
for (let x = 12; x <= 15; x++) { set(battle1, x, 9, 'W'); set(battle1, x, 10, 'w'); }
set(battle1, 11, 8, 'G'); set(battle1, 11, 9, 'G'); set(battle1, 11, 10, 'G');
const sleep = [...Array(11).fill('................'), '.KKKKK..........', 'KHHHHHKKKKKKKKK.', 'KHhSSKCCCCCCCPBK', 'KhSSSKcCCCCCCPBK', '.KKKKKKKKKKKKKK.'];
const camp = ['................', '................', ...idle0.slice(0, 12), '....KPPPPPPBK...', '....KKKKKKKKK...'];
// Gear tiers show growth: tier 1 plain, tier 2 adds a round shield (LV 4+), tier 3 adds a gold circlet (LV 8+).
HP.I = '#5b8fd9'; HP.i = '#3d6bb0'; HP.T = '#4361ee'; HP.t = '#2f3fa8'; HP.O = '#fdfdf7';
function gear(rows, tier) {
  const r = rows.map((x) => x);
  if (tier >= 3) { const y = r.findIndex((row) => row.includes('H')); r[y] = r[y].replace(/H/g, 'G'); }
  if (tier >= 2) {
    const y = r.findIndex((row) => row.includes('C'));
    ['.KK.', 'KIiK', 'KIiK', 'KIiK', '.KK.'].forEach((s, j) => [...s].forEach((ch, i) => { if (ch !== '.' && r[y + 1 + j]) set(r, i + 1, y + 1 + j, ch); }));
  }
  return r;
}
// Sleeping hero gets a bedroll and pillow so the pose reads at a glance.
const sleepBed = sleep.map((x) => x);
sleepBed[11] = '................'; sleepBed[12] = '.KKKKKKKKKKKKKKK'; sleepBed[13] = 'KOKhSSKTTTTTTTTK';
sleepBed[14] = 'KOKSSSKTtTtTtTtK'; sleepBed[15] = 'KKKKKKKKKKKKKKKK';
const HERO = [38, 66, 20, 20];
render('hero_sleep', sprite(sleepBed, HP, 40, 70), HERO);
for (const tier of [1, 2, 3]) {
  for (const [n, rows] of Object.entries({ idle_0: idle0, idle_1: idle1, walk_0: walk0, walk_1: walk1, battle_0: battle0, battle_1: battle1, camp })) {
    render(`hero${tier}_${n}`, sprite(gear(rows, tier), HP, 40, 70), HERO);
  }
}

// Enemies scale with level: gloop (LV 1-4), bat (LV 5-8), stone golem (LV 9+). All original designs.
const FOE = [64, 60, 20, 26];
const GP = { K: '#1a1c2c', M: '#9b5de5', m: '#6a3bb0', E: '#ffffff' };
const g0 = ['......KKKK......', '....KKMMMMKK....', '...KMMMMMMMMK...', '..KMMEEEMMMMMK..', '..KMEEKKEMMMMK..', '.KMMEEKKEMMMMMK.',
  '.KMMMEEEMMMMMmK.', '.KMMMMMMMMMMmmK.', '.KmMMMMMMMMmmmK.', '..KmmmmmmmmmmK..', '...KKKKKKKKKK...'];
const g1 = ['................', '................', ...g0.slice(1, 3), ...g0.slice(4, 8), '.KmMMMMMMMMMmmmK', 'KmmmmmmmmmmmmmmK', '.KKKKKKKKKKKKKK.'];
render('foe1_0', sprite(g0, GP, 66, 75), FOE);
render('foe1_1', sprite(g1, GP, 66, 75), FOE);
const BP = { K: '#1a1c2c', M: '#4a4e69', m: '#6c6f93', E: '#ff5d5d' };
render('foe2_0', sprite(['KK............KK', 'KMK..........KMK', 'KmMK..KKKK..KMmK', '.KmMKKMMMMKKMmK.', '..KMMMMEMEMMMK..', '...KKMMMMMMKK...', '.....KMKKMK.....', '......K..K......'], BP, 66, 63), FOE);
render('foe2_1', sprite(['................', '......KKKK......', '....KKMMMMKK....', '..KKMMEMEMMMKK..', '.KmMMMMMMMMMMmK.', 'KmMK.KMMMMK.KMmK', 'KMK...KMMK...KMK', 'KK.....KK.....KK'], BP, 66, 64), FOE);
const RP = { K: '#1a1c2c', R: '#8d99ae', r: '#5c677d', E: '#ffd166' };
const golem = ['....KKKKKK....', '...KRRRRRRK...', '...KRErrERK...', '...KRRRRRRK...', '.KKKKrRRrKKKK.', 'KRRRKRRRRKRRRK', 'KRrRKRRRRKRrRK',
  'KRrRKRrRRKRrRK', 'KKKKKRRRRKKKKK', '....KRRRRK....', '...KRRKKRRK...', '...KRRK.KRRK..', '...KRK...KRK..', '...KKK...KKK..'];
render('foe3_0', sprite(golem, RP, 67, 72), FOE);
render('foe3_1', sprite(['..............', ...golem.slice(0, 4), ...golem.slice(4, 9).map((r) => r), ...golem.slice(9, 13)], RP, 67, 72), FOE);

// Campfire (two flame frames) for charging.
const FP = { F: '#ffb703', f: '#fb8500', r: '#e63946', L: '#6b4226', K: '#1a1c2c' };
const fire0 = ['...F....', '..FfF...', '..fFfF..', '.FfrfF..', '.frrrfF.', '.frrrrf.', '..frrf..', 'LLKLLKLL', '.LL..LL.'];
const fire1 = [...fire0.slice(0, 7).map((r) => [...r].reverse().join('')), ...fire0.slice(7)];
render('fire_0', sprite(fire0, FP, 59, 77), [58, 76, 10, 10]);
render('fire_1', sprite(fire1, FP, 59, 77), [58, 76, 10, 10]);

// Floating Zzz while sleeping, sparkles when the step goal is reached.
render('zzz_0', text('Z', 55, 64, '#bde0fe') + text('Z', 62, 55, '#dbeefe'), [52, 50, 20, 22]);
render('zzz_1', text('Z', 57, 61, '#bde0fe') + text('Z', 64, 52, '#dbeefe'), [52, 50, 20, 22]);
const spark = (x, y, c) => rect(x - 1, y, 3, 1, c) + rect(x, y - 1, 1, 3, c);
render('sparkle_0', spark(37, 68, '#ffd166') + spark(58, 74, '#ffffff') + spark(45, 62, '#ffffff'), [34, 60, 28, 28]);
render('sparkle_1', spark(39, 77, '#ffffff') + spark(56, 66, '#ffd166') + spark(51, 61, '#ffd166'), [34, 60, 28, 28]);

// Notification bubble ("!" style speech bubble; the count is drawn on top).
render('bubble', sprite(['.KKKKKKKKKKKKKK.', 'KWWWWWWWWWWWWWWK', 'KWWWWWWWWWWWWWWK', 'KWWWWWWWWWWWWWWK', 'KWWWWWWWWWWWWWWK', 'KWWWWWWWWWWWWWWK',
  'KWWWWWWWWWWWWWWK', 'KWWWWWWWWWWWWWWK', 'KWWWWWWWWWWWWWWK', '.KKKKKKWWKKKKKK.', '......KWK.......', '.......K........'], { K: '#1a1c2c', W: '#fdfdf7' }, 44, 56), [44, 56, 16, 12]);

// ---------- Components ----------
const WHITE = C.paper, DARK = C.ink;
// Meter: framed bar with tick marks at 25/50/75%. Frame and ticks are separate so the fill sits between them.
const meterFrame = (x, y, w) => rect(x, y, w, G.meterH, C.ink) + rect(x, y, w, 1, C.paper) + rect(x, y + G.meterH - 1, w, 1, C.paper) + rect(x, y, 1, G.meterH, C.paper) + rect(x + w - 1, y, 1, G.meterH, C.paper);
const meterTicks = (x, y, w) => [0.25, 0.5, 0.75].map((t) => rect(x + 1 + Math.round((w - 2) * t), y + 1, 1, G.meterH - 2, C.ink)).join('');
const meterFill = (name, x, y, w, c, hi) => render(name, rect(x + 1, y + 1, w - 2, G.meterH - 2, c) + rect(x + 1, y + 1, w - 2, 1, hi), [x + 1, y + 1, w - 2, G.meterH - 2]);
// Panel: the dialog-box style (ink outline, paper border, panel fill, notched corners).
const panel = (x, y, w, h) => rect(x + 1, y, w - 2, h, C.ink) + rect(x, y + 1, w, h - 2, C.ink) + rect(x + 2, y + 1, w - 4, h - 2, C.panel) + rect(x + 1, y + 2, w - 2, h - 4, C.panel)
  + rect(x + 2, y + 1, w - 4, 1, C.paper) + rect(x + 2, y + h - 2, w - 4, 1, C.paper) + rect(x + 1, y + 2, 1, h - 4, C.paper) + rect(x + w - 2, y + 2, 1, h - 4, C.paper);

// HUD: HP = battery, XP = progress to the next level, LV = level.
render('hud', text('HP', G.labelX, G.hudRow1, C.paper, 1, C.ink) + text('XP', G.labelX, G.hudRow2, C.paper, 1, C.ink) + text('LV', G.valueX, G.hudRow2, C.paper, 1, C.ink)
  + meterFrame(G.meterX, G.hudRow1, G.meterW) + meterFrame(G.meterX, G.hudRow2, G.meterW), [26, 12, 64, 18]);
render('hud_ticks', meterTicks(G.meterX, G.hudRow1, G.meterW) + meterTicks(G.meterX, G.hudRow2, G.meterW), [G.meterX, G.hudRow1, G.meterW, G.hudRow2 - G.hudRow1 + G.meterH]);
meterFill('fill_hp', G.meterX, G.hudRow1, G.meterW, C.health, C.healthHi);
meterFill('fill_hp_low', G.meterX, G.hudRow1, G.meterW, C.danger, C.dangerHi);
meterFill('fill_xp', G.meterX, G.hudRow2, G.meterW, C.accent, C.accentHi);
render('star', sprite(['...Y...', '..YYY..', 'YYYYYYY', '.YYYYY.', '.YY.YY.', 'Y.....Y'], { Y: C.accent }, 101, 22), [101, 22, 7, 6]);

// Today's foe: a small meter above it that empties as you walk toward your step goal.
{
  const x = G.foeX + 2, y = G.foeMeterY;
  render('foe_meter', rect(x, y, 18, 4, C.ink) + rect(x, y, 18, 1, C.paper) + rect(x, y + 3, 18, 1, C.paper) + rect(x, y, 1, 4, C.paper) + rect(x + 17, y, 1, 4, C.paper), [x, y, 18, 4]);
}
render('foe_fill', rect(G.foeX + 3, G.foeMeterY + 1, 16, 2, C.foe) + rect(G.foeX + 3, G.foeMeterY + 1, 16, 1, C.foeHi), [G.foeX + 3, G.foeMeterY + 1, 16, 2]);
// Quest complete: an open treasure chest where the foe stood.
render('chest', sprite(['..KKKKKKKKKK..', '.KBBBBBBBBBBK.', 'KYYYYYYYYYYYYK', 'KBGGGGGGGGGGBK', 'KKKKKKYYKKKKKK', 'KBBBBBKYKBBBBK', 'KBBBBBBBBBBBBK', 'KBBBBBBBBBBBBK', 'KKKKKKKKKKKKKK'],
  { K: C.ink, B: '#8a5a2b', Y: C.accent, G: '#fff0b3' }, G.foeX + 3, 77), [G.foeX, G.foeY, 20, 26]);

// Dialog box for the time and date.
render('box', panel(G.boxX, G.boxY, G.boxW, G.boxH), [G.boxX, G.boxY, G.boxW, G.boxH]);

// Digit images in four styles: time (display white), hud (body white), low (body red), ink (dark, for the bubble).
const STYLES = { t: [C.paper, TOKENS.type.display, null], h: [C.paper, 1, C.ink], r: [C.dangerText, 1, C.ink], k: [C.ink, 1, null] };
for (const [st, [c, sc, sh]] of Object.entries(STYLES)) for (let d = 0; d <= 9; d++) render(`d${st}_${d}`, text(String(d), 0, 0, c, sc, sh), [0, 0, 5 * sc + (sh ? sc : 0), 7 * sc + (sh ? sc : 0)]);
render('colon', rect(0, 3, 2, 2, WHITE) + rect(0, 9, 2, 2, WHITE), [0, 0, 2, 14]);
['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].forEach((d, i) => render(`dow_${i + 1}`, text(d, 0, 0, '#ffd166', 1, DARK), [0, 0, 18, 8]));

// Always-on cover: silhouettes only.
render('ambient', rect(0, 0, 120, 120, '#000000') + (() => {
  let s = '';
  for (let x = 0; x < 120; x++) { const top = 70 - Math.round(6 + 4 * Math.sin(x / 9) + 2 * Math.sin(x / 3.7)); s += rect(x, top, 1, 1, '#2b3348'); }
  return s + rect(0, 84, 120, 1, '#2b3348') + sprite(sleep.slice(11), { K: '#3a4258', H: '#2b3348', h: '#2b3348', S: '#2b3348', C: '#2b3348', c: '#2b3348', P: '#2b3348', B: '#2b3348' }, 40, 81)
    + rect(34, 87, 52, 1, '#3a4258') + rect(34, 109, 52, 1, '#3a4258') + rect(33, 88, 1, 21, '#3a4258') + rect(86, 88, 1, 21, '#3a4258');
})());

render('tap', '', [0, 0, 1, 1]);
writeFileSync('art/placements.json', JSON.stringify(placements, null, 1));

// ---------- Mockups for checking states without a watch ----------
const P = placements;
const layer = (n, dx = 0, dy = 0) => `<image href="data:image/png;base64,${readFileSync(`${OUT}/${n}.png`).toString('base64')}" x="${P[n].x + dx}" y="${P[n].y + dy}" width="${P[n].w}" height="${P[n].h}"/>`;
const num = (st, v, x, y, adv) => String(v).split('').map((ch, i) => layer(`d${st}_${ch}`, x * U + i * adv * U - P[`d${st}_${ch}`].x, y * U - P[`d${st}_${ch}`].y)).join('');
function mock(file, period, heroLayers, extra = [], hh = 21, mm = 58, lm = 0, lv = 4) {
  const layers = [`sky_${period}`, ...(period === 'night' ? ['stars_0'] : [`cloud_${period}`]), `mountains_${period}`, `hills_${period}`, `landmark_${lm}_${period}`, `ground_${period}`, ...heroLayers, 'hud', 'fill_hp', 'fill_xp', 'hud_ticks', 'box', ...extra];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480"><clipPath id="c"><circle cx="240" cy="240" r="240"/></clipPath><rect width="480" height="480" fill="#000"/><g clip-path="url(#c)">
${layers.map((n) => (n === 'cloud_' + period ? layer(n, 120, 90) : layer(n))).join('')}
${num('h', 76, 76, 13, 6)}${num('h', lv, 88, 22, 6)}${hh < 10 ? num('t', hh, 41, 88, 12) + layer('colon', 53 * U, 88 * U) + num('t', String(mm).padStart(2, '0'), 57, 88, 12)
    : num('t', hh, 35, 88, 12) + layer('colon', 59 * U, 88 * U) + num('t', String(mm).padStart(2, '0'), 63, 88, 12)}${layer('dow_4', 45 * U, 103 * U)}${num('h', 3, 66, 103, 6)}
</g></svg>`;
  writeFileSync(file, new Resvg(svg).render().asPng());
}
mock(`${OUT}/preview.png`, 'day', ['hero1_idle_0'], [], 10, 8, 0, 1);
if (process.argv[2]) {
  const d = process.argv[2];
  mock(`${d}/mock_day.png`, 'day', ['hero2_walk_0', 'foe2_0', 'foe_meter', 'foe_fill'], [], 13, 20, 1, 5);
  mock(`${d}/mock_battle.png`, 'dusk', ['hero3_battle_0', 'chest', 'sparkle_0'], [], 18, 5, 2, 9);
  mock(`${d}/mock_night.png`, 'night', ['hero_sleep', 'zzz_0'], [], 1, 56, 3, 11);
  mock(`${d}/mock_camp.png`, 'dawn', ['hero2_camp', 'fire_0', 'sparkle_0'], [], 6, 40, 0, 2);
  // Contact sheet: rows of sprites on a sky-blue background.
  const rowsOf = [
    ['hero1_idle_0', 'hero1_walk_0', 'hero1_battle_0', 'hero1_camp', 'hero_sleep', 'foe1_0', 'foe1_1'],
    ['hero2_idle_0', 'hero2_walk_1', 'hero2_battle_1', 'hero2_camp', 'foe2_0', 'foe2_1', 'fire_0'],
    ['hero3_idle_0', 'hero3_idle_1', 'hero3_battle_0', 'hero3_camp', 'foe3_0', 'foe3_1', 'fire_1'],
    ['landmark_0_day', 'landmark_1_day', 'landmark_2_day', 'landmark_3_day', 'landmark_0_night', 'landmark_2_night', 'landmark_3_dusk'],
  ];
  const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${7 * 140}" height="${rowsOf.length * 160}"><rect width="100%" height="100%" fill="#6bb8f0"/>${rowsOf.map((row, j) => row.map((n, i) => `<image href="data:image/png;base64,${readFileSync(`${OUT}/${n}.png`).toString('base64')}" x="${i * 140 + 10}" y="${j * 160 + 10}" width="${P[n].w}" height="${P[n].h}"/>`).join('')).join('')}</svg>`;
  writeFileSync(`${d}/sheet.png`, new Resvg(sheet).render().asPng());
}
console.log(`rendered ${Object.keys(placements).length} images`);
