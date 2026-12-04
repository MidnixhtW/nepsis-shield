// Generates res/raw/watchface.xml (Watch Face Format v1, 480x480) for Pixel Wayfarer.
// Usage: node art/build-xml.mjs   (run from the project folder, after art/render.mjs)
//
// Hero state, in priority order:
//   battle  heart rate >= 120          sword swings at a gloop
//   camp    charging                   sits by a campfire
//   sleep   22:00-6:00 and HR < 65     lies down, Zzz
//   walk    heart rate >= 95           walks, ground scrolls
//   idle    otherwise                  breathes
import { readFileSync, writeFileSync } from 'node:fs';

const P = JSON.parse(readFileSync('art/placements.json', 'utf8'));
const { grid: G } = JSON.parse(readFileSync('art/tokens.json', 'utf8'));
const U = G.unit;
// Level: starts at 1 and goes up every 1,000 steps. XP fills toward the next level.
const LV = 'clamp(floor([STEP_COUNT] / 1000) + 1, 1, 99)';
const tierOf = [[`${LV} >= 8`, 3], [`${LV} >= 4`, 2]];
const QUEST_DONE = '[STEP_PERCENT] >= 100';
const BATTLE = '[HEART_RATE] >= 120';
const CAMP = '[BATTERY_CHARGING_STATUS]';
const SLEEP = '([HOUR_0_23] >= 22 || [HOUR_0_23] < 6) && [HEART_RATE] > 0 && [HEART_RATE] < 65';
const WALK = '[HEART_RATE] >= 95';
const PERIOD = [['dawn', '[HOUR_0_23] >= 5 && [HOUR_0_23] < 8'], ['day', '[HOUR_0_23] >= 8 && [HOUR_0_23] < 17'], ['dusk', '[HOUR_0_23] >= 17 && [HOUR_0_23] < 20']];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cdata = (e) => `<![CDATA[${e}]]>`;
let uid = 0;
const nm = (p) => `${p}${++uid}`;
function img(res, extra = '', at) {
  const p = P[res];
  const [x, y] = at ?? [p.x, p.y];
  return `<PartImage name="${nm(res)}" x="${x}" y="${y}" width="${p.w}" height="${p.h}">${extra}<Image resource="${res}" /></PartImage>`;
}
function condition(cases, def) {
  const ids = cases.map(() => nm('e'));
  return `<Condition><Expressions>${cases.map(([e], i) => `<Expression name="${ids[i]}">${cdata(e)}</Expression>`).join('')}</Expressions>
${cases.map(([, c], i) => `<Compare expression="${ids[i]}">${c}</Compare>`).join('\n')}${def ? `\n<Default>${def}</Default>` : ''}</Condition>`;
}
const group = (name, inner, extra = '', [x, y, w, h] = [0, 0, 480, 480]) => `<Group name="${nm(name)}" x="${x}" y="${y}" width="${w}" height="${h}">${extra}${inner}</Group>`;
// Two-frame animation at `hz` frames per second.
const frames = (a, b, hz) => condition([[`floor([SECOND_MILLISECOND] * ${hz}) % 2 == 0`, img(a)]], img(b));
// A number drawn with digit images, most significant first; leading zeros hidden unless keepZeros.
function number(value, places, style, x, y, adv, keepZeros = false) {
  let s = '';
  for (let i = 0; i < places; i++) {
    const k = places - 1 - i, pow = 10 ** k;
    const vis = k === 0 || keepZeros ? '' : `(${value}) >= ${pow} && `;
    s += condition(Array.from({ length: 10 }, (_, d) => [`${vis}floor((${value}) / ${pow}) % 10 == ${d}`, img(`d${style}_${d}`, '', [(x + i * adv) * U, y * U])]));
  }
  return s;
}
const tap = (x, y, w, h, target) => `<PartImage name="${nm('tap')}" x="${x * U}" y="${y * U}" width="${w * U}" height="${h * U}"><Launch target="${target}" /><Image resource="tap" /></PartImage>`;
const hideInAmbient = '<Variant mode="AMBIENT" target="alpha" value="0" />';
const tiltX = (k) => `<Gyro x="clamp([ACCELEROMETER_ANGLE_X], -40, 40) * ${k}" />`;

// Sun and moon follow arcs across the sky: x from 10 to 102, peak height at mid-arc.
const sunT = '(([HOUR_0_23] + [MINUTE] / 60.0 - 6) / 12)';
const moonT = '(((([HOUR_0_23] + 6) % 24) + [MINUTE] / 60.0) / 12)';
const arc = (t) => `<Transform target="x" value="${esc(`(10 + ${t} * 92) * 4`)}" /><Transform target="y" value="${esc(`(50 - sin(3.14159 * ${t}) * 20) * 4`)}" />`;
const scenery = (p) => [
  img(`sky_${p}`),
  p === 'night' ? group('stars', frames('stars_0', 'stars_1', 0.5)) : '',
  p === 'night' ? img('moon', arc(moonT), [0, 0]) : condition([['[HOUR_0_23] >= 6 && [HOUR_0_23] < 18', img('sun', arc(sunT), [0, 0])]], img('moon', arc(moonT), [0, 0])),
  p === 'night' ? '' : group('clouds', img(`cloud_${p}`, `<Transform target="x" value="${esc('((([MINUTE] * 60 + [SECOND]) % 300) / 300) * 640 - 100')}" />`, [0, 72])
    + img(`cloud_${p}`, `<Transform target="x" value="${esc('((([MINUTE] * 60 + [SECOND] + 170) % 300) / 300) * 640 - 100')}" />`, [0, 148]), tiltX(0.4)),
  group('mountains', img(`mountains_${p}`), tiltX(0.25)),
  group('hills', img(`hills_${p}`), tiltX(0.6)),
  condition([[`${LV} >= 10`, img(`landmark_3_${p}`)], [`${LV} >= 7`, img(`landmark_2_${p}`)], [`${LV} >= 4`, img(`landmark_1_${p}`)]], img(`landmark_0_${p}`)),
  img(`ground_${p}`, `<Transform target="x" value="${esc(`(${WALK} && !(${BATTLE})) ? -fract([SECOND_MILLISECOND] * 0.75) * 32 : 0`)}" />`),
].join('\n');

// Hero sprite for a state, picking the gear tier from today's level.
const geared = (state, hz) => condition(tierOf.map(([e, t]) => [e, group(`t${t}${state}`, frames(`hero${t}_${state}_0`, `hero${t}_${state}_1`, hz))]),
  group(`t1${state}`, frames(`hero1_${state}_0`, `hero1_${state}_1`, hz)));
const gearedStill = (state) => condition(tierOf.map(([e, t]) => [e, img(`hero${t}_${state}`)]), img(`hero1_${state}`));
// Today's foe (by weekday) with a meter that empties as you walk toward your goal; an open chest once you reach it.
const foeFill = `<Transform target="width" value="${esc('clamp(100 - [STEP_PERCENT], 3, 100) * 0.64')}" />`;
const foe = (hz) => condition([[QUEST_DONE, img('chest')]], group('foe',
  condition([['[DAY_OF_WEEK] % 3 == 1', group('f1', frames('foe1_0', 'foe1_1', hz))], ['[DAY_OF_WEEK] % 3 == 2', group('f2', frames('foe2_0', 'foe2_1', hz))]],
    group('f3', frames('foe3_0', 'foe3_1', hz))) + img('foe_meter') + img('foe_fill', foeFill)));

const hero = condition([
  [BATTLE, group('battle', geared('battle', 4) + foe(3))],
  [CAMP, group('camp', gearedStill('camp') + frames('fire_0', 'fire_1', 5))],
  [SLEEP, group('sleep', img('hero_sleep') + frames('zzz_0', 'zzz_1', 1))],
  [WALK, group('walk', geared('walk', 4) + foe(1))],
], group('idle', geared('idle', 1) + foe(1)));

const xml = `<?xml version="1.0" encoding="utf-8"?>
<!-- Generated by art/build-xml.mjs. Edit that file, not this one. -->
<WatchFace width="480" height="480" clipShape="CIRCLE">
  <Metadata key="CLOCK_TYPE" value="DIGITAL" />
  <Metadata key="PREVIEW_TIME" value="10:08:32" />
  <Scene backgroundColor="#ff000000">
<!-- Sky, sun or moon, clouds or stars, mountains and hills (tilt parallax), tree, ground -->
${condition(PERIOD.map(([p, e]) => [e, group(`scene_${p}`, scenery(p))]), group('scene_night', scenery('night')))}

<!-- The hero -->
${hero}

<!-- Step goal reached (quest complete): sparkles around the hero and a star by the level -->
${condition([[QUEST_DONE, group('levelup', frames('sparkle_0', 'sparkle_1', 2) + img('star'))]])}

<!-- Unread notifications: speech bubble with the count -->
${condition([['[UNREAD_NOTIFICATION_COUNT] > 0', group('notif', img('bubble') + number('clamp([UNREAD_NOTIFICATION_COUNT], 0, 99)', 2, 'k', 47, 58, 6) )]])}

<!-- HUD: HP = battery, XP = step goal, LV = thousands of steps -->
${img('hud')}
${condition([['[BATTERY_PERCENT] < 20', img('fill_hp_low', `<Transform target="width" value="${esc('clamp([BATTERY_PERCENT], 1, 100) * 1.24')}" />`)]],
  img('fill_hp', `<Transform target="width" value="${esc('clamp([BATTERY_PERCENT], 1, 100) * 1.24')}" />`))}
${img('fill_xp', `<Transform target="width" value="${esc('clamp([STEP_COUNT] % 1000, 10, 1000) * 0.124')}" />`)}
${img('hud_ticks')}
${condition([['[BATTERY_PERCENT] < 20', group('hpLow', number('[BATTERY_PERCENT]', 3, 'r', G.valueX, G.hudRow1, 6))]], group('hp', number('[BATTERY_PERCENT]', 3, 'h', G.valueX, G.hudRow1, 6)))}
${number(LV, 2, 'h', G.levelX, G.hudRow2, 6)}

<!-- Dialog box with the time and date -->
${img('box')}

<!-- Always-on: silhouettes cover everything above; time stays visible -->
${img('ambient', '<Variant mode="AMBIENT" target="alpha" value="255" />').replace('<PartImage ', '<PartImage alpha="0" ')}

<!-- Time (24-hour), centered for one- or two-digit hours. The colon blinks only when the screen is fully on. -->
${(() => {
  const layout = (hx, cx, mx) => number('[HOUR_0_23]', hx.length, 't', hx[0], G.timeY, 12)
    + condition([['[SECOND] % 2 == 0', img('colon', hideInAmbient, [cx * U, G.timeY * U])]])
    + img('colon', '<Variant mode="AMBIENT" target="alpha" value="255" />', [cx * U, G.timeY * U]).replace('<PartImage ', '<PartImage alpha="0" ')
    + number('[MINUTE]', 2, 't', mx, G.timeY, 12, true);
  return condition([['[HOUR_0_23] < 10', group('time1', layout([41], 53, 57))]], group('time2', layout([35, 47], 59, 63)));
})()}

<!-- Date: day of week and day of month (hidden in always-on mode) -->
${group('date', condition([1, 2, 3, 4, 5, 6].map((d) => [`[DAY_OF_WEEK] == ${d}`, img(`dow_${d}`, '', [45 * U, 103 * U])]), img('dow_7', '', [45 * U, 103 * U]))
  + number('[DAY]', 2, 'h', 66, 103, 6), hideInAmbient)}

<!-- Tap areas -->
${tap(38, 66, 20, 20, 'com.fitbit.FitbitMobile/com.google.android.wearable.fitbit.mainapp.exercise.MainActivity')}
${tap(26, 12, 70, 9, 'BATTERY_STATUS')}
${tap(26, 21, 84, 9, 'com.fitbit.FitbitMobile/com.google.android.wearable.fitbit.mainapp.today.TodayMainActivity')}
${tap(32, 86, 56, 25, 'CALENDAR')}
  </Scene>
</WatchFace>
`;
writeFileSync('res/raw/watchface.xml', xml);
console.log(`wrote res/raw/watchface.xml (${xml.length} chars)`);
