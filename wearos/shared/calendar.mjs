// The Church calendar for the Nepsis watch faces: one list of feasts, both faces read it.
// Watch faces can't compute Pascha, so movable feasts become per-year (YEAR, DAY_OF_YEAR) checks for YEARS.
export const YEARS = Array.from({ length: 20 }, (_, i) => 2026 + i); // 2026-2045

// Orthodox Pascha: Julian computus, converted to the Gregorian calendar (+13 days, valid 1900-2099).
export function orthodoxPascha(y) {
  const a = y % 4, b = y % 7, c = y % 19;
  const d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31), day = ((d + e + 114) % 31) + 1;
  return new Date(Date.UTC(y, month - 1, day + 13));
}
// Western Easter: anonymous Gregorian algorithm.
export function westernPascha(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(y, month - 1, day));
}
export const dayOfYear = (dt) => Math.round((dt - Date.UTC(dt.getUTCFullYear(), 0, 1)) / 86400000) + 1;

function rangeExpr(paschaFn, from, to) {
  return YEARS.map((y) => {
    const p = paschaFn(y).getTime();
    const a = dayOfYear(new Date(p + from * 86400000)), b = dayOfYear(new Date(p + to * 86400000));
    return a === b ? `([YEAR] == ${y} && [DAY_OF_YEAR] == ${a})` : `([YEAR] == ${y} && [DAY_OF_YEAR] >= ${a} && [DAY_OF_YEAR] <= ${b})`;
  }).join(' || ');
}
/**
 * Days `from`..`to` relative to Pascha, as a WFF expression.
 * With `westernSetting` (a UserConfiguration id), the face follows that switch; otherwise Orthodox dates.
 */
export function paschaDays(from, to, { westernSetting } = {}) {
  const orthodox = rangeExpr(orthodoxPascha, from, to);
  if (!westernSetting) return orthodox;
  const cfg = `[CONFIGURATION.${westernSetting}]`;
  return `((${cfg} == "TRUE") && (${rangeExpr(westernPascha, from, to)})) || ((${cfg} != "TRUE") && (${orthodox}))`;
}
export const fixedDay = (m, d) => `([MONTH] == ${m} && [DAY] == ${d})`;

/**
 * Feasts in priority order (the first that matches wins). `tone` picks the bezel:
 * mourning (Holy Friday) or festal (everything else).
 */
export const FEASTS = [
  { id: 'holy_friday', en: 'HOLY FRIDAY', el: 'Η ΜΕΓΑΛΗ ΠΑΡΑΣΚΕΥΗ', pascha: [-2, -2], tone: 'mourning' },
  { id: 'pascha', en: 'CHRIST IS RISEN', el: 'ΧΡΙΣΤΟΣ ΑΝΕΣΤΗ', pascha: [0, 6], tone: 'festal' }, // all of Bright Week
  { id: 'palm', en: 'PALM SUNDAY', el: 'Η ΒΑΪΟΦΟΡΟΣ', pascha: [-7, -7], tone: 'festal' },
  { id: 'ascension', en: 'ASCENSION', el: 'Η ΑΝΑΛΗΨΙΣ', pascha: [39, 39], tone: 'festal' },
  { id: 'pentecost', en: 'PENTECOST', el: 'Η ΠΕΝΤΗΚΟΣΤΗ', pascha: [49, 49], tone: 'festal' },
  { id: 'nativity', en: 'NATIVITY OF CHRIST', el: 'Η ΓΕΝΝΗΣΙΣ ΤΟΥ ΧΡΙΣΤΟΥ', fixed: [12, 25], tone: 'festal' },
  { id: 'theophany', en: 'THEOPHANY', el: 'ΤΑ ΑΓΙΑ ΘΕΟΦΑΝΕΙΑ', fixed: [1, 6], tone: 'festal' },
  { id: 'meeting', en: 'MEETING OF THE LORD', el: 'Η ΥΠΑΠΑΝΤΗ ΤΟΥ ΚΥΡΙΟΥ', fixed: [2, 2], tone: 'festal' },
  { id: 'annunciation', en: 'ANNUNCIATION', el: 'Ο ΕΥΑΓΓΕΛΙΣΜΟΣ', fixed: [3, 25], tone: 'festal' },
  { id: 'transfiguration', en: 'TRANSFIGURATION', el: 'Η ΜΕΤΑΜΟΡΦΩΣΙΣ', fixed: [8, 6], tone: 'festal' },
  { id: 'dormition', en: 'DORMITION OF THE THEOTOKOS', el: 'Η ΚΟΙΜΗΣΙΣ ΤΗΣ ΘΕΟΤΟΚΟΥ', fixed: [8, 15], tone: 'festal' },
  { id: 'theotokos_birth', en: 'NATIVITY OF THE THEOTOKOS', el: 'ΤΟ ΓΕΝΕΘΛΙΟΝ ΤΗΣ ΘΕΟΤΟΚΟΥ', fixed: [9, 8], tone: 'festal' },
  { id: 'exaltation', en: 'EXALTATION OF THE CROSS', el: 'Η ΥΨΩΣΙΣ ΤΟΥ ΣΤΑΥΡΟΥ', fixed: [9, 14], tone: 'festal' },
  { id: 'entrance', en: 'ENTRANCE OF THE THEOTOKOS', el: 'ΤΑ ΕΙΣΟΔΙΑ ΤΗΣ ΘΕΟΤΟΚΟΥ', fixed: [11, 21], tone: 'festal' },
  { id: 'synaxis', en: 'SYNAXIS OF THE ARCHANGELS', el: 'ΣΥΝΑΞΙΣ ΤΩΝ ΑΡΧΑΓΓΕΛΩΝ', fixed: [11, 8], tone: 'festal' },
  { id: 'chonae', en: 'MIRACLE AT CHONAE', el: 'ΤΟ ΕΝ ΧΩΝΑΙΣ ΘΑΥΜΑ', fixed: [9, 6], tone: 'festal' },
];
export const feastExpr = (f, opts) => (f.fixed ? fixedDay(...f.fixed) : paschaDays(...f.pascha, opts));

/** Wednesdays and Fridays, except the fast-free weeks (after the Publican, Bright Week, after Pentecost, Dec 25 to Jan 4). */
export function fastDayExpr(opts) {
  const free = [paschaDays(-70, -64, opts), paschaDays(0, 6, opts), paschaDays(49, 55, opts), '([MONTH] == 12 && [DAY] >= 25)', '([MONTH] == 1 && [DAY] <= 4)'];
  return `([DAY_OF_WEEK] == 4 || [DAY_OF_WEEK] == 6) && !(${free.map((e) => `(${e})`).join(' || ')})`;
}

/** Reads the shared tokens file. */
import { readFileSync } from 'node:fs';
export const TOKENS = JSON.parse(readFileSync(new URL('./tokens.json', import.meta.url), 'utf8'));
/** '#rrggbb' to WFF's '#aarrggbb'. */
export const argb = (hex, alpha = 'ff') => `#${alpha}${hex.slice(1)}`;
