import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { ILLUSTRATION, LIT_KNOT } from "@/lib/illustrations";
import { alongCurve } from "@/lib/curvePlace";

// The Jesus Prayer counter drawn as a real prayer rope (komboskini) lying on the table: a long loop of black wool
// knots, an amber wood bead at each marker, and at the bottom a bead and the cross tied of knots. Every knot, bead and
// the cross is an ElevenLabs photograph. Knots prayed this round catch a little gold, the knot under the fingers is
// ringed, and every tap gives the rope a small tug.

const W = 300;
const H = 486;
const CX = 150;
const CY = 192;
const RX = 116;
const RY = 166;
const GAP = 0.3; // radians left open at the bottom, where the rope is gathered at the bead and cross

type Unit = { kind: "knot"; index: number } | { kind: "bead" };

/** How many knots the drawn rope has, from how often a marker comes. */
function ropeSize(markerEvery: number) {
  if (markerEvery >= 100) return 100;
  if (markerEvery === 33) return 33;
  return 50;
}

// Beads mark the markers. Where the marker is the whole rope (33, 50 or 100), the rope still carries beads the way
// real ones do: every 11 knots on a 33, every 10 on a 50, every 25 on a 100.
function beadEvery(size: number, markerEvery: number) {
  if (markerEvery < size) return markerEvery;
  return size === 33 ? 11 : size === 50 ? 10 : 25;
}

// A tall oval, like the rope laid out in the photo, open at the bottom where it is gathered. It starts just left of
// the gap and goes up the left side first.
function ropePoint(t: number) {
  const angle = Math.PI / 2 + GAP / 2 + t * (Math.PI * 2 - GAP);
  return { x: CX + RX * Math.cos(angle) + 4 * Math.sin(2 * angle), y: CY + RY * Math.sin(angle) };
}

function layout(size: number, markerEveryIn: number) {
  const markerEvery = beadEvery(size, markerEveryIn);
  const units: Unit[] = [];
  for (let i = 0; i < size; i += 1) {
    units.push({ kind: "knot", index: i });
    // A bead after every marker knot, but not at the end, where the large bead already sits.
    if ((i + 1) % markerEvery === 0 && i + 1 < size) units.push({ kind: "bead" });
  }
  const curve = alongCurve(ropePoint);
  const weight = (unit: Unit) => (unit.kind === "bead" ? 1.2 : 1);
  const total = units.reduce((sum, unit) => sum + weight(unit), 0);
  const step = curve.total / total;
  let along = 0;
  return {
    cord: curve.path,
    knotSize: Math.min(26, step * 1.6),
    beadSize: Math.min(19, step * 1.3),
    placed: units.map((unit) => {
      const middle = along + weight(unit) / 2;
      along += weight(unit);
      return { unit, ...curve.at(middle / total) };
    }),
  };
}

export function PrayerRopeLoop({
  count,
  goal,
  markerEvery,
  onTap,
  className,
}: {
  count: number;
  goal: number;
  markerEvery: number;
  onTap: () => void;
  className?: string;
}) {
  const size = ropeSize(markerEvery);
  const { placed, cord, knotSize, beadSize } = useMemo(() => layout(size, markerEvery), [size, markerEvery]);
  // Where the fingers are on the rope this time round. After a full round the rope starts again, all dark.
  const onRope = count % size;
  const reached = goal > 0 && count >= goal;
  // When the rule is longer than the rope, say which time round this is, as one keeps count on a real rope.
  const rounds = goal > size ? Math.ceil(goal / size) : 0;
  const round = Math.min(rounds, Math.floor(count / size) + 1);

  return (
    <button
      type="button"
      onClick={onTap}
      aria-label={`Prayer rope. Count a prayer. ${count} of ${goal} today.`}
      className={cn(
        "relative mx-auto block w-full max-w-[19rem] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" aria-hidden>
        <defs>
          <radialGradient id="rope-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#d8b26a" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#d8b26a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* key={count}: every knot counted gives the whole rope a small tug downward, the way it moves in the hand. */}
        <g key={count} className="motion-safe:animate-[rope-tug_280ms_ease-out]">
          {/* The cord the knots are tied on, gathered at the bottom. */}
          <path d={cord} fill="none" stroke="#0e0e10" strokeWidth={3} />

          {placed.map(({ unit, x, y, deg }, i) => {
            if (unit.kind === "bead") {
              return (
                <image
                  key={`b${i}`}
                  href={ILLUSTRATION.woodBead}
                  x={-beadSize / 2}
                  y={-beadSize / 2}
                  width={beadSize}
                  height={beadSize}
                  transform={`translate(${x} ${y}) rotate(${deg + 90})`}
                />
              );
            }
            const current = unit.index === onRope;
            const lit = unit.index < onRope;
            const size = current ? knotSize * 1.18 : knotSize;
            return (
              <g key={`k${unit.index}`} transform={`translate(${x} ${y}) rotate(${deg})`}>
                {current ? <circle r={knotSize * 1.25} fill="url(#rope-glow)" className="motion-safe:animate-pulse" /> : null}
                <image href={ILLUSTRATION.woolKnot} x={-size / 2} y={-size / 2} width={size} height={size} style={lit ? { filter: LIT_KNOT } : undefined} />
                {current ? <circle r={knotSize * 0.66} fill="none" stroke="#d8b26a" strokeWidth={1.6} /> : null}
              </g>
            );
          })}

          {/* Gathered at the bottom: a wooden bead, then the cross tied of wool knots. */}
          <path d={`M${CX - 14} ${CY + RY - 3}Q${CX} ${CY + RY + 4} ${CX + 14} ${CY + RY - 3}`} fill="none" stroke="#0e0e10" strokeWidth={3} />
          <image href={ILLUSTRATION.woodBead} x={CX - 10} y={CY + RY + 1} width={20} height={20} />
          <image href={ILLUSTRATION.ropeCross} x={CX - 50} y={CY + RY + 14} width={100} height={100} />
        </g>
      </svg>

      <span className="pointer-events-none absolute inset-x-0 top-[39.5%] grid -translate-y-1/2 justify-items-center">
        <span className="text-5xl font-semibold tabular-nums tracking-tight">{count}</span>
        <span className="mt-1 text-sm font-semibold text-muted-foreground">of {goal}</span>
        {rounds && !reached ? (
          <span className="mt-1 text-sm tabular-nums text-foreground/80">
            Round {round} of {rounds}, knot {onRope + 1}
          </span>
        ) : null}
        <span className="mt-1 text-sm text-muted-foreground">{reached ? "Glory to God" : "Tap to pray"}</span>
      </span>
    </button>
  );
}
