# Pixel Wayfarer design system

Experience goal: a glance at your wrist checks on a small adventurer whose day mirrors yours, and walking visibly carries them further.

Tokens live in `art/tokens.json`. `art/render.mjs` (art) and `art/build-xml.mjs` (watch face logic) both read them, so positions and colors never drift apart.

## Grid

- Canvas: 120 x 120 logical pixels, 1 logical pixel = 4 screen pixels (`grid.unit`). Scale by whole numbers only.
- Safe area: everything important stays inside the 60-pixel circle. The HUD rows sit at y 13 and 22, and the dialog box spans y 86 to 111.
- HUD columns: labels at x 28, meters at x 41 (33 wide), values at x 76, level digits at x 88.

## Color

| Token | Use | Rule |
|---|---|---|
| `ink` | outlines, text shadow, meter background | the only near-black |
| `paper` | text, meter and panel borders | the only near-white |
| `panel` | dialog box fill | |
| `accent` | XP fill, gold, day of week, level star | gold always means reward or progress |
| `health` | HP fill | |
| `danger` / `dangerText` | HP under 20% | never the only signal: the bar also shortens and the number shows |
| `foe` | the foe's health meter | red means the enemy, never the player |
| `dream` | Zzz | |

Scenery colors are tinted per time of day (`PERIODS` in `render.mjs`): dawn warm, day neutral, dusk rose, night blue and dark.

## Type

One original 5x7 pixel font. Two sizes: `display` (2x) for the time only, `body` (1x) for everything else. Letters advance 6 pixels, a space is 4. Body text on the scene always has a 1-pixel `ink` drop shadow for contrast against the sky.

## Components

| Component | Parts | States |
|---|---|---|
| Meter | frame (paper border on ink), fill, tick marks at 25/50/75% | HP: normal, low (red). XP: fills toward the next level. Foe: empties toward your step goal |
| Panel (dialog box) | ink outline, paper border, panel fill, notched corners | always on; outline only in always-on mode |
| Digits | 10 images per style: `t` time, `h` HUD, `r` low HP, `k` ink | leading zeros hidden, except minutes |
| Bubble | white speech bubble over the hero with the unread count | shown only when there are unread notifications |
| Hero | 16x16 sprite, 2-frame animations | idle, walk, battle, sleep (bedroll), camp. Gear tier 1, 2 (shield, LV 4+) or 3 (gold circlet, LV 8+) |
| Foe | today's foe by weekday: gloop, bat, golem | bounces slowly; faster in battle. Replaced by an open chest when the step goal is reached |
| Landmark | the right edge of the scene | cottage (LV 1-3), pine forest (LV 4-6), castle (LV 7-9), summit banner (LV 10+) |

## Motion

- Two-frame loops only, between 0.5 and 5 frames per second.
- The colon blinks only when the screen is fully on. In always-on mode it stays solid, and nothing moves.
- Tilt moves only the background layers, by a few pixels, for depth.

## Always-on

Black background with dim outlines, the hero asleep in silhouette, and the time. Well under 15% of pixels are lit. No seconds, no blinking.

## Rules

- Your effort should always change something visible: the meters, gear, landmark and foe meter all respond to steps.
- Colors keep one meaning everywhere: gold is progress, red is danger or the enemy, and blue is the panel.
- Nothing gambling-like. Every reward comes from real steps, never chance.
