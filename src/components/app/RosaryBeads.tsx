import { useMemo } from "react";
import type { RosaryBeadKind } from "@/lib/rosaryBeads";
import { cn } from "@/lib/utils";
import { ILLUSTRATION } from "@/lib/illustrations";
import { alongCurve, type Placed as OnCurve } from "@/lib/curvePlace";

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

// The pendant, from just under the centrepiece down to the Cross, with a slight sway like the photo.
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

// Each picture is cut out on a square. SIDE is that square on the 300 by 500 drawing; RING is the visible piece inside
// it (half width, half height), for the gold ring and the glow.
const SIDE: Record<RosaryBeadKind, number> = { small: 14, large: 21, chain: 19, cross: 82, centre: 46 };
const RING: Record<RosaryBeadKind, [number, number]> = { small: [7, 7], large: [8.5, 9.5], chain: [9, 4.5], cross: [26, 38], centre: [17, 21] };

/**
 * The whole Rosary as it lies in the hand: blue wood beads, bronze beads for the Our Fathers, a tan cord knot for
 * each Glory be, the icon centrepiece with its two angels and the painted Cross. Every piece is an ElevenLabs
 * photograph. Prayed beads catch the light and the one under the fingers is ringed in gold. The drawing is a button:
 * tapping it moves to the next bead.
 */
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
  const here = placed[Math.min(current, placed.length - 1)];
  const [hw, hh] = RING[here.kind];

  return (
    <button
      type="button"
      onClick={onTap}
      disabled={finished}
      aria-label={finished ? "Rosary complete" : `Rosary beads, ${current + 1} of ${units.length}. Tap to move to the next bead.`}
      className={cn("tap mx-auto block w-full max-w-[250px] rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full" aria-hidden="true">
        <defs>
          <radialGradient id="rb-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f2d48a" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#f2d48a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* The tan cord the beads are strung on. */}
        <path d={cord} fill="none" stroke="#c4a57a" strokeWidth={2.4} strokeLinejoin="round" />
        <path d={pendantCord} fill="none" stroke="#c4a57a" strokeWidth={2.4} strokeLinecap="round" />

        {!finished ? (
          <circle cx={here.x} cy={here.y} r={Math.max(hw, hh) * 1.5 + 4} fill="url(#rb-glow)" className="motion-safe:animate-pulse" />
        ) : null}

        {/* The two small bronze angels hang from the centrepiece, as on the rosary in the photo. */}
        <image href={ILLUSTRATION.angel} x={CX - 44} y={MEDAL_Y - 4} width={22} height={22} transform={`rotate(14 ${CX - 33} ${MEDAL_Y + 7})`} />
        <image href={ILLUSTRATION.angel} x={CX + 22} y={MEDAL_Y - 4} width={22} height={22} transform={`rotate(-14 ${CX + 33} ${MEDAL_Y + 7})`} />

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
          // Beads turn with the cord; the cord knot lies along it. The Cross and the icon hang straight.
          const turn = item.kind === "chain" ? item.deg : item.kind === "large" ? item.deg + 90 : 0;
          const lit = (prayed || isHere) && (item.kind === "small" || item.kind === "chain");
          return (
            <g key={index} opacity={!prayed && !isHere ? 0.78 : 1} transform={`translate(${item.x} ${item.y}) rotate(${turn})`}>
              <image href={href} x={-side / 2} y={-side / 2} width={side} height={side} style={lit ? { filter: "brightness(1.35)" } : undefined} />
              {isHere ? <ellipse rx={rx + 2.5} ry={ry + 2.5} fill="none" stroke="#f2d48a" strokeWidth={1.5} /> : null}
            </g>
          );
        })}

        {label ? (
          <text x={CX} y={CY + 5} textAnchor="middle" className="fill-muted-foreground text-[15px] font-medium">
            {label}
          </text>
        ) : null}
      </svg>
    </button>
  );
}
