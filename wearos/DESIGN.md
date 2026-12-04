# Nepsis watch face design system

Both faces share one visual language: Byzantine gold, lapis and crimson on true black, a classical Greek serif, and the Church calendar. Values live in `shared/tokens.json`; the calendar in `shared/calendar.mjs`. A face's scripts read these files instead of typing their own values.

## Principles

1. **The edge is black.** Nothing important sits beyond 89% of the radius (`geometry.safeRadius` 214 of 240), so the face melts into the glass.
2. **Time first, then the day, then the body.** Time is the largest element; the date, feast or fast comes second; steps, battery and heart rate are small and peripheral.
3. **Color means one thing.** Gold is the icon's light and progress; crimson is a feast, the Lord's day, or low battery; violet is Holy Friday only; lapis is ordinary time.
4. **Motion only while the screen is on**, and nothing blinks or moves in always-on mode.
5. **Signs, not gauges.** Data is carried by symbols from the tradition where possible: oil in the vigil lamp for battery, gold around the halo for steps, a fish for a fast day.

## Tokens

| Group | Tokens | Use |
|---|---|---|
| Gold ramp | `goldHi`, `gold`, `goldLo`, `goldDeep`, `goldText` | gradients on rims and the cross; numerals and labels use `goldText` |
| Ground | `black`, `ink`, `lapis`, `lapisDeep` | background, cartouche, ordinary bezel |
| Liturgical | `crimson`, `crimsonBright`, `festal`/`festalDeep`, `mourning`/`mourningDeep` | feast bezel, Sunday, Holy Friday, low battery |
| Light | `cream`, `flame` | text on dark, lamp flame and glow |
| Always-on | `ambientGold`, `ambientLine`, `ambientDim` | the only colors allowed in always-on mode |
| Dark variant | `dark.*` | the muted palette of the all-black Orthodox Digital face |

Type: GFS Didot for everything (Greek and Latin). Sizes: time 45 (St Michael, inside the cartouche) or 104 (Orthodox Digital), labels 17, captions 12.

Geometry: 480x480 canvas, ring at radius 206, progress arcs at 192, tap targets at least 48 dp.

Motion (`motion.*`): second hands sweep at 15 Hz; the cross shimmer runs 2 seconds of every 10; the always-on layer shifts up to 4 px each minute against burn-in.

## Components

| Component | St Michael | Orthodox Digital |
|---|---|---|
| Time | gold in the lapis cartouche | large cream numerals, center |
| Day line | Greek prayer hour along the lower rim | English weekday and date |
| Feast line | Greek feast name, crimson bezel (violet on Holy Friday) | English feast name in crimson |
| Fast day | two fish beside the time | fish and FAST DAY |
| Battery | oil level in the vigil lamp; medallion with percent | lamp icon, right arc, percent |
| Steps | gold around the visible halo rim | left arc and count |
| Heart rate | contest mode (sword painting) at 120 bpm or more | pulsing heart and figure |
| Seconds | pearl on the outer rim | pearl with a comet trail on the ring |
| Prayer | (not on this face) | tap the cross: three pages, Prayer to St Michael |

## Calendar

`shared/calendar.mjs` holds the single feast list, in priority order, with an English and a Greek name for each, and the rules for fast days. Movable feasts follow Orthodox Pascha for 2026 to 2045; St Michael also offers a Western-date switch in its settings. Add a feast once there and both faces get it.

## Always-on

Black, dim gold outlines of the icon or cross, and the time. No seconds, steps, heart rate or blinking. Well under 15% of pixels lit.
