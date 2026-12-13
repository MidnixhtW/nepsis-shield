import { useMemo } from "react";
import type { RosaryBeadKind } from "@/lib/rosaryBeads";
import { cn } from "@/lib/utils";
import { ILLUSTRATION } from "@/lib/illustrations";

type Placed = { kind: RosaryBeadKind; x: number; y: number };

const WIDTH = 300;
const HEIGHT = 430;
const CX = 150;
const CY = 146;
const R = 118;
const CENTRE_Y = CY + R;
const PENDANT_UNITS = 7; // Cross, Our Father, three Hail Marys, Glory be, Our Father of the first mystery.

const WEIGHT: Record<RosaryBeadKind, number> = { small: 1, chain: 0.8, large: 1.9, cross: 0, centre: 0 };
const LOOP_PAD = 1.6;

function layout(units: RosaryBeadKind[]): Placed[] {
  // The pendant, from the Cross up to the centerpiece.
  const pendantY = [384, 344, 328, 314, 300, 290, 284];
  const placed: Placed[] = units.slice(0, PENDANT_UNITS).map((kind, index) => ({ kind, x: CX, y: pendantY[index] }));

  // The loop, starting at the centerpiece and going round to the left.
  const loop = units.slice(PENDANT_UNITS, -1);
  const total = loop.reduce((sum, kind) => sum + WEIGHT[kind], 0) + LOOP_PAD * 2;
  let along = LOOP_PAD;
  for (const kind of loop) {
    const middle = along + WEIGHT[kind] / 2;
    along += WEIGHT[kind];
    const angle = Math.PI / 2 + (middle / total) * Math.PI * 2;
    placed.push({ kind, x: CX + R * Math.cos(angle), y: CY + R * Math.sin(angle) });
  }

  placed.push({ kind: "centre", x: CX, y: CENTRE_Y });
  return placed;
}

/**
 * The whole Rosary drawn as it lies in the hand. Prayed beads fill in, the one under the fingers glows, and the chain
 * lights for each Glory be. The drawing is a button: tapping it moves to the next bead.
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
  const placed = useMemo(() => layout(units), [units]);
  const finished = current >= units.length;
  const here = placed[Math.min(current, placed.length - 1)];

  return (
    <button
      type="button"
      onClick={onTap}
      disabled={finished}
      aria-label={finished ? "Rosary complete" : `Rosary beads, ${current + 1} of ${units.length}. Tap to move to the next bead.`}
      className={cn("tap mx-auto block w-full max-w-[240px] rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full" aria-hidden="true">
        <defs>
          <radialGradient id="rb-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f2d48a" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#f2d48a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* The cord. */}
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#c7a679" strokeWidth={2.2} />
        <line x1={CX} y1={CENTRE_Y} x2={CX} y2={360} stroke="#c7a679" strokeWidth={2.2} />

        {!finished ? (
          <circle cx={here.x} cy={here.y} r={here.kind === "small" || here.kind === "chain" ? 14 : 20} fill="url(#rb-glow)" className="motion-safe:animate-pulse" />
        ) : null}

        {placed.map((item, index) => {
          const prayed = index < current;
          const isHere = index === current;
          const dim = !prayed && !isHere ? 0.7 : 1;
          const ring = isHere ? "#f2d48a" : "#5e4318";
          // Every bead and piece is a photograph made with ElevenLabs (see lib/illustrations). A ring marks where you are.
          const mark = isHere ? <circle cx={item.x} cy={item.y} r={item.kind === "small" ? 8 : item.kind === "chain" ? 6 : 12} fill="none" stroke={ring} strokeWidth={1.5} /> : null;
          const piece = (href: string, w: number, h: number, dy = 0, lit = false) => (
            <g key={index} opacity={dim}>
              <image href={href} x={item.x - w / 2} y={item.y - h / 2 + dy} width={w} height={h} style={lit ? { filter: "brightness(1.3)" } : undefined} />
              {mark}
            </g>
          );
          // A bronze Orthodox cross with a red field.
          if (item.kind === "cross") return piece(ILLUSTRATION.orthodoxCross, 72, 72, -4);
          // The centrepiece: a small icon of the Theotokos in a bronze frame.
          if (item.kind === "centre") return piece(ILLUSTRATION.theotokosCentre, 40, 40);
          // The Glory be is said on the cord between decades: a small bronze bead marks it.
          if (item.kind === "chain") return piece(ILLUSTRATION.bronzeBead, 8, 8, 0, prayed || isHere);
          // A bronze bead for each Our Father.
          if (item.kind === "large") return piece(ILLUSTRATION.bronzeBead, 19, 19);
          // Deep blue glass beads for the Hail Marys; the ones prayed catch the light.
          return piece(ILLUSTRATION.blueBead, 13, 13, 0, prayed || isHere);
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
