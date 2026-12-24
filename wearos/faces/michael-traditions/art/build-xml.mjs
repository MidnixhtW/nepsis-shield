// Generates res/raw/watchface.xml (Watch Face Format v1, 480x480) for St Michael Through the Ages.
// Usage: node art/build-xml.mjs   (run from the project folder, after art/render.mjs)
//
// The painting changes every hour, cycling through ten Christian traditions (art/traditions.mjs).
// Glance hierarchy: 1 time; 2 tradition name; 3 weekday and date.
// Screen on: the painting breathes in a slow 60-second zoom. Always-on: dim time, name and rule only,
// shifted a few pixels each minute against burn-in.
import { readFileSync, writeFileSync } from 'node:fs';
import { TOKENS, argb } from '../../../shared/calendar.mjs';
import { TRADITIONS } from './traditions.mjs';

const P = JSON.parse(readFileSync('art/placements.json', 'utf8'));
const T = TOKENS.color;
const COLOR = { cream: argb(T.cream), gold: argb(T.gold), crimson: argb(T.crimsonBright), dim: argb(T.ambientGold), dimLine: argb(T.ambientDim) };
const SM = '[SECOND_MILLISECOND]';
const N = TRADITIONS.length;
const WEEKDAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
let uid = 0;
const nm = (p) => `${p}${++uid}`;
const img = (res, extra = '') => { const p = P[res]; return `<PartImage name="${nm(res)}" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}">${extra}<Image resource="${res}" /></PartImage>`; };
function condition(cases, def) {
  const ids = cases.map(() => nm('e'));
  return `<Condition><Expressions>${cases.map(([e], i) => `<Expression name="${ids[i]}"><![CDATA[${e}]]></Expression>`).join('')}</Expressions>
${cases.map(([, c], i) => `<Compare expression="${ids[i]}">${c}</Compare>`).join('\n')}${def ? `\n<Default>${def}</Default>` : ''}</Condition>`;
}
const text = (x, y, w, h, size, color, template, params = []) => `<PartText name="${nm('t')}" x="${x}" y="${y}" width="${w}" height="${h}"><Text align="CENTER"><Font family="gfs_didot" size="${size}" color="${color}"><Template>${template}${params.map((p) => `<Parameter expression="${p}" />`).join('')}</Template></Font></Text></PartText>`;
const group = (name, inner, extra = '', attrs = '') => `<Group name="${nm(name)}" x="0" y="0" width="480" height="480" ${attrs}>${extra}${inner}</Group>`;
const hide = '<Variant mode="AMBIENT" target="alpha" value="0" />';
const onlyAmbient = '<Variant mode="AMBIENT" target="alpha" value="255" />';
const shift = `<Transform target="x" value="${esc('(([MINUTE] % 5) - 2) * 2')}" /><Transform target="y" value="${esc('((floor([MINUTE] / 5) % 5) - 2) * 2')}" />`;

// Which tradition this hour: hour % 10 (00:00 Coptic, 01:00 Byzantine ... 09:00 Modern, 10:00 Coptic again).
const pick = (make) => condition(TRADITIONS.slice(0, N - 1).map((t, i) => [`([HOUR_0_23] % ${N}) == ${i}`, make(t)]), make(TRADITIONS[N - 1]));
const clock = (color) => `<DigitalClock x="40" y="316" width="400" height="84">
  <TimeText format="hh:mm" hourFormat="SYNC_TO_DEVICE" align="CENTER" x="0" y="0" width="400" height="84"><Font family="gfs_didot" size="72" color="${color}" /></TimeText>
</DigitalClock>`;
// Slow breathing zoom, period 60 s (divides the seconds wrap, so it never jumps).
const zoom = `1.015 + 0.015 * sin(${SM} * 0.1047198)`;

const xml = `<?xml version="1.0" encoding="utf-8"?>
<WatchFace width="480" height="480" clipShape="CIRCLE">
  <Metadata key="CLOCK_TYPE" value="DIGITAL" />
  <Metadata key="PREVIEW_TIME" value="10:08:32" />
  <Scene backgroundColor="#ff000000">
${group('art', `
${group('zoom', pick((t) => img(`paint_${t.key}`)), `<Transform target="scaleX" value="${esc(zoom)}" /><Transform target="scaleY" value="${esc(zoom)}" />`, 'pivotX="0.5" pivotY="0.38"')}
${img('band')}
${clock(COLOR.cream)}
${img('rule')}
${pick((t) => text(60, 408, 360, 26, 18, COLOR.gold, t.label))}
${condition(WEEKDAYS.slice(0, 6).map((d, i) => [`[DAY_OF_WEEK] == ${i + 1}`, text(110, 434, 260, 22, 15, i === 0 ? COLOR.crimson : COLOR.cream, `${d}  %s`, ['[DAY]'])]), text(110, 434, 260, 22, 15, COLOR.cream, `${WEEKDAYS[6]}  %s`, ['[DAY]']))}
`, hide)}
${group('ambient', `
${clock(COLOR.dim)}
${img('rule_dim')}
${pick((t) => text(60, 408, 360, 26, 18, COLOR.dimLine, t.label))}
`, onlyAmbient + shift, 'alpha="0"')}
  </Scene>
</WatchFace>
`;
writeFileSync('res/raw/watchface.xml', xml);
console.log(`wrote res/raw/watchface.xml (${xml.length} chars)`);
