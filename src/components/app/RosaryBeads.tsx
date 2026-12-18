import { useMemo } from "react";
import type { RosaryBeadKind } from "@/lib/rosaryBeads";
import { classes } from "@/lib/classes";
import { ILLUSTRATION } from "@/lib/illustrations";
import { alongCurve, type Placed as OnCurve } from "@/lib/curvePlace";
import { NightRedFilter, useNightRedFilter } from "@/components/app/NightRedFilter";
import css from "./RosaryBeads.module.css";

type Placed = OnCurve & { kind: RosaryBeadKind };

const WIDTH = 300;
const HEIGHT = 500;
const CX = 150;
const CY = 160;
const RX = 122;
const RY = 136;
const MEDAL_Y = 314;
const PENDANT_UNITS = 7; // Cross, Our Father, three Hail Marys, Glory be, Our Father of the first mystery.

const WEIGHT: Record<RosaryBeadKind, number> = { small: 1, chain: 0.95, large: 1.75, cross: 0, centre: 0 };
const LOOP_PAD = 1.4;

// The loop hangs the way a rosary lies when it is held up: round at the top, drawn in toward the centrepiece below.
function loopPoint(t: number) {
  const theta = Math.PI / 2 + t * Math.PI * 2;
  const pinch = 0.6 + 0.4 * ((1 - Math.sin(theta)) / 2);
  return { x: CX + RX * Math.cos(theta) * pinch + 5 * Math.sin(3 * theta), y: CY + RY * Math.sin(theta) };
}

// Pendant positions, from the Cross up to just under the centrepiece.
const PENDANT_Y = [460, 412, 396, 383, 370, 357, 345];
const pendantX = (y: number) => CX + 9 * Math.sin((y - MEDAL_Y) / 34);

function layout(units: RosaryBeadKind[]) {
  const loop = alongCurve(loopPoint);
  const placed: Placed[] = units.slice(0, PENDANT_UNITS).map((kind, index) => ({ kind, x: pendantX(PENDANT_Y[index]), y: PENDANT_Y[index], deg: 90 }));

  const ring = units.slice(PENDANT_UNITS, -1);
  const total = ring.reduce((sum, kind) => sum + WEIGHT[kind], 0) + LOOP_PAD * 2;
  let along = LOOP_PAD;
  for (const kind of ring) {
    const middle = along + WEIGHT[kind] / 2;
    along += WEIGHT[kind];
    placed.push({ kind, ...loop.at(middle / total) });
  }

  placed.push({ kind: "centre", x: CX, y: MEDAL_Y, deg: 0 });
  const pendant = PENDANT_Y.slice().reverse().map((y) => `${pendantX(y).toFixed(1)} ${y}`);
  return { placed, cord: loop.path, pendantCord: `M${CX} ${MEDAL_Y}L${pendant.join("L")}` };
}

// SIDE is the square each picture is cut on; RING is the visible part inside it (half width, half height).
const SIDE: Record<RosaryBeadKind, number> = { small: 14, large: 21, chain: 19, cross: 82, centre: 46 };
const RING: Record<RosaryBeadKind, [number, number]> = { small: [7, 7], large: [8.5, 9.5], chain: [9, 4.5], cross: [26, 38], centre: [17, 21] };

/** The Rosary drawn as one button: tapping it moves to the next bead. Prayed beads are lit, the current one ringed. */
export function RosaryBeads({
  units,
  current,
  label,
  onTap,
  className,
}: {
  units: RosaryBeadKind[];
  current: number;
  label?: string;
  onTap: () => void;
  className?: string;
}) {
  const { placed, cord, pendantCord } = useMemo(() => layout(units), [units]);
  const finished = current >= units.length;
  const night = useNightRedFilter();

  return (
    <button
      type="button"
      onClick={onTap}
      disabled={finished}
      aria-label={finished ? "Rosary complete" : `Rosary beads, ${current + 1} of ${units.length}. Tap to move to the next bead.`}
      className={classes("tap", css.beads, className)}
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={css.drawing} style={night.style} aria-hidden="true">
        <NightRedFilter id={night.id} />
        <path d={cord} fill="none" strokeWidth={2.4} strokeLinejoin="round" className={css.cord} />
        <path d={pendantCord} fill="none" strokeWidth={2.4} strokeLinecap="round" className={css.cord} />

        <image href={ILLUSTRATION.angel} x={CX - 44} y={MEDAL_Y - 4} width={22} height={22} transform={`rotate(14 ${CX - 33} ${MEDAL_Y + 7})`} className={css.art} />
        <image href={ILLUSTRATION.angel} x={CX + 22} y={MEDAL_Y - 4} width={22} height={22} transform={`rotate(-14 ${CX + 33} ${MEDAL_Y + 7})`} className={css.art} />

        {placed.map((item, index) => {
          const prayed = index < current;
          const isHere = index === current;
          const side = SIDE[item.kind];
          const [rx, ry] = RING[item.kind];
          const href =
            item.kind === "cross"
              ? ILLUSTRATION.orthodoxCross
              : item.kind === "centre"
                ? ILLUSTRATION.theotokosIcon
                : item.kind === "chain"
                  ? ILLUSTRATION.cordKnot
                  : item.kind === "large"
                    ? ILLUSTRATION.bronzeBead
                    : ILLUSTRATION.blueBead;
          // The Cross and the icon hang straight; everything else follows the cord.
          const turn = item.kind === "chain" ? item.deg : item.kind === "large" ? item.deg + 90 : 0;
          const lit = (prayed || isHere) && (item.kind === "small" || item.kind === "chain");
          return (
            <g key={index} opacity={!prayed && !isHere ? 0.78 : 1} transform={`translate(${item.x} ${item.y}) rotate(${turn})`}>
              <image href={href} x={-side / 2} y={-side / 2} width={side} height={side} className={lit ? css.lit : css.art} />
              {isHere ? <ellipse rx={rx + 2.5} ry={ry + 2.5} fill="none" strokeWidth={2} className={css.here} /> : null}
            </g>
          );
        })}

        {label ? (
          <text x={CX} y={CY + 5} textAnchor="middle" className={css.label}>
            {label}
          </text>
        ) : null}
      </svg>
    </button>
  );
}
