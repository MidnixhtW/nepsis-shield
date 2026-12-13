import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { ILLUSTRATION, LIT_KNOT } from "@/lib/illustrations";

// The Jesus Prayer counter drawn as a real Byzantine prayer rope (chotki): black wool knots tied in the woven cross
// knot, a wooden or red bead after each marker, and at the bottom the woven cross and tassel. Knots prayed this round
// catch a little gold, the knot under the fingers glows, and every tap gives the rope a small tug.

const W = 300;
const H = 396;
const CX = 150;
const CY = 146;
const R = 112;
const GAP = 0.34; // radians left open at the bottom, where the rope is gathered at the bead and cross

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

function layout(size: number, markerEveryIn: number) {
  const markerEvery = beadEvery(size, markerEveryIn);
  const units: Unit[] = [];
  for (let i = 0; i < size; i += 1) {
    units.push({ kind: "knot", index: i });
    // A bead after every marker knot, but not at the end, where the large bead already sits.
    if ((i + 1) % markerEvery === 0 && i + 1 < size) units.push({ kind: "bead" });
  }
  const weight = (unit: Unit) => (unit.kind === "bead" ? 1.25 : 1);
  const total = units.reduce((sum, unit) => sum + weight(unit), 0);
  const span = Math.PI * 2 - GAP;
  const step = (R * span) / total;
  let along = 0;
  return {
    knotSize: Math.min(19, step * 1.12),
    beadSize: Math.min(10, step * 0.72),
    placed: units.map((unit) => {
      const middle = along + weight(unit) / 2;
      along += weight(unit);
      // Start just left of the gap at the bottom and go round clockwise on screen (up the left side first).
      const angle = Math.PI / 2 + GAP / 2 + (middle / total) * span;
      return { unit, x: CX + R * Math.cos(angle), y: CY + R * Math.sin(angle), deg: (angle * 180) / Math.PI + 90 };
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
  const { placed, knotSize, beadSize } = useMemo(() => layout(size, markerEvery), [size, markerEvery]);
  // Where the fingers are on the rope this time round. After a full round the rope starts again, all dark.
  const onRope = count % size;
  const reached = goal > 0 && count >= goal;
  // When the rule is longer than the rope, say which time round this is, as one keeps count on a real rope.
  const rounds = goal > size ? Math.ceil(goal / size) : 0;
  const round = Math.min(rounds, Math.floor(count / size) + 1);
  const scale = knotSize / 16;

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
          {/* A knot of black wool and an amber wood bead, photographed (made with ElevenLabs). A counted knot takes the
              lamp's warm light. */}
          <symbol id="rope-knot" viewBox="-8 -8 16 16" overflow="visible">
            <image href={ILLUSTRATION.woolKnot} x={-8.6} y={-8.6} width={17.2} height={17.2} />
          </symbol>
          <symbol id="rope-knot-lit" viewBox="-8 -8 16 16" overflow="visible">
            <image href={ILLUSTRATION.woolKnot} x={-8.6} y={-8.6} width={17.2} height={17.2} style={{ filter: LIT_KNOT }} />
          </symbol>
        </defs>

        {/* key={count}: every knot counted gives the whole rope a small tug downward, the way it moves in the hand. */}
        <g key={count} className="motion-safe:animate-[rope-tug_280ms_ease-out]">
          <g>
          {/* The cord the knots are tied on, gathered at the bottom. */}
          <circle cx={CX} cy={CY} r={R} fill="none" stroke="#0e0e10" strokeWidth={2.4} />

          {placed.map(({ unit, x, y, deg }, i) => {
            if (unit.kind === "bead") {
              return (
                <image
                  key={`b${i}`}
                  href={ILLUSTRATION.woodBead}
                  x={x - beadSize * 1.08}
                  y={y - beadSize * 1.08}
                  width={beadSize * 2.16}
                  height={beadSize * 2.16}
                  transform={`rotate(${deg} ${x} ${y})`}
                />
              );
            }
            const current = unit.index === onRope;
            const lit = unit.index < onRope;
            return (
              <g key={`k${unit.index}`} transform={`translate(${x} ${y}) rotate(${deg})`}>
                {current ? <circle r={knotSize * 1.25} fill="url(#rope-glow)" className="motion-safe:animate-pulse" /> : null}
                <use
                  href={lit ? "#rope-knot-lit" : "#rope-knot"}
                  x={-8}
                  y={-8}
                  width={16}
                  height={16}
                  transform={`scale(${current ? scale * 1.18 : scale})`}
                />
                {current ? <circle r={knotSize * 0.68} fill="none" stroke="#d8b26a" strokeWidth={1.6} /> : null}
              </g>
            );
          })}

          </g>

          {/* Gathered at the bottom: a wooden bead, then the cross, itself tied of knots. */}
          <image href={ILLUSTRATION.woodBead} x={CX - 11} y={CY + R + 2} width={22} height={22} />
          <g transform={`translate(${CX} ${CY + R + 30})`}>
            {[
              [0, 0], [0, 12], [-13, 24], [-25, 24], [13, 24], [25, 24], [0, 24], [0, 36], [0, 48], [0, 60], [0, 72],
            ].map(([dx, dy]) => (
              <use key={`${dx},${dy}`} href="#rope-knot" x={dx - 8} y={dy - 8} width={16} height={16} />
            ))}
          </g>
        </g>
      </svg>

      <span className="pointer-events-none absolute inset-x-0 top-[37%] grid -translate-y-1/2 justify-items-center">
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
