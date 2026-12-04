// Church calendar helpers: Pascha dates and WFF expressions for movable and fixed feasts.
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
const dayOfYear = (dt) => Math.round((dt - Date.UTC(dt.getUTCFullYear(), 0, 1)) / 86400000) + 1;

// Days from Pascha `from`..`to` (inclusive), as a WFF expression over YEAR and DAY_OF_YEAR.
function rangeExpr(paschaFn, from, to) {
  return YEARS.map((y) => {
    const p = paschaFn(y);
    const a = dayOfYear(new Date(p.getTime() + from * 86400000));
    const b = dayOfYear(new Date(p.getTime() + to * 86400000));
    return a === b ? `([YEAR] == ${y} && [DAY_OF_YEAR] == ${a})` : `([YEAR] == ${y} && [DAY_OF_YEAR] >= ${a} && [DAY_OF_YEAR] <= ${b})`;
  }).join(' || ');
}
// Follows the "Western Pascha date" setting (off = Orthodox).
export function movable(from, to) {
  return `(([CONFIGURATION.westernPascha] == "TRUE") && (${rangeExpr(westernPascha, from, to)})) || (([CONFIGURATION.westernPascha] != "TRUE") && (${rangeExpr(orthodoxPascha, from, to)}))`;
}
export const fixed = (m, d) => `([MONTH] == ${m} && [DAY] == ${d})`;
