import { useEffect, useMemo, useState } from "react";
import { classes } from "@/lib/classes";
import { ILLUSTRATION } from "@/lib/illustrations";
import { NightRedFilter, useNightRedFilter } from "@/components/app/NightRedFilter";
import { alongCurve } from "@/lib/curvePlace";
import css from "./PrayerRopeLoop.module.css";

// The Jesus Prayer counter drawn as a prayer rope (komboskini). Knots prayed this round are lit and the current knot
// is ringed.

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

// When the marker is the whole rope, space the beads as real ropes do: every 11 on a 33, 10 on a 50, 25 on a 100.
function beadEvery(size: number, markerEvery: number) {
  if (markerEvery < size) return markerEvery;
  return size === 33 ? 11 : size === 50 ? 10 : 25;
}

// A tall oval open at the bottom, starting left of the gap and running up the left side.
function ropePoint(t: number) {
  const angle = Math.PI / 2 + GAP / 2 + t * (Math.PI * 2 - GAP);
  return { x: CX + RX * Math.cos(angle) + 4 * Math.sin(2 * angle), y: CY + RY * Math.sin(angle) };
}

function layout(size: number, markerEveryIn: number) {
  const markerEvery = beadEvery(size, markerEveryIn);
  const units: Unit[] = [];
  for (let i = 0; i < size; i += 1) {
    units.push({ kind: "knot", index: i });
    // No bead after the last knot: the large bead at the bottom stands there.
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
  const onRope = count % size;
  const reached = goal > 0 && count >= goal;
  // Rules longer than the rope are counted in rounds.
  const rounds = goal > size ? Math.ceil(goal / size) : 0;
  const round = Math.min(rounds, Math.floor(count / size) + 1);
  // Offline before the photographs were cached, the rope is drawn plainly instead of showing broken pictures.
  const [artMissing, setArtMissing] = useState(false);
  const onArtError = () => setArtMissing(true);
  const night = useNightRedFilter();
  // An SVG image that fails to load does not always fire its own error event, so the pictures are checked once here.
  useEffect(() => {
    let live = true;
    for (const src of [ILLUSTRATION.woolKnot, ILLUSTRATION.woodBead, ILLUSTRATION.ropeCross]) {
      const probe = new Image();
      probe.onerror = () => {
        if (live) setArtMissing(true);
      };
      probe.src = src;
    }
    return () => {
      live = false;
    };
  }, []);

  return (
    <button
      type="button"
      onClick={onTap}
      aria-label={goal > 0 ? `Prayer rope. Count a prayer. ${count} of ${goal} today.` : `Prayer rope. Count a prayer. ${count} today.`}
      className={classes(
        css.rope,
        className,
      )}
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className={css.drawing} style={night.style} aria-hidden>
        <NightRedFilter id={night.id} />
        {/* Re-keyed on each count so the tug animation replays. */}
        <g key={count} className={css.tug}>
          <path d={cord} fill="none" strokeWidth={3} className={css.cord} />

          {placed.map(({ unit, x, y, deg }, i) => {
            if (unit.kind === "bead") {
              if (artMissing) return <circle key={`b${i}`} cx={x} cy={y} r={beadSize * 0.4} className={css.drawnBead} />;
              return (
                <image
                  key={`b${i}`}
                  href={ILLUSTRATION.woodBead}
                  x={-beadSize / 2}
                  y={-beadSize / 2}
                  width={beadSize}
                  height={beadSize}
                  transform={`translate(${x} ${y}) rotate(${deg + 90})`}
                  className={css.art}
                  onError={onArtError}
                />
              );
            }
            const current = unit.index === onRope;
            const lit = unit.index < onRope;
            const size = current ? knotSize * 1.18 : knotSize;
            return (
              <g key={`k${unit.index}`} transform={`translate(${x} ${y}) rotate(${deg})`}>
                {artMissing ? (
                  <circle r={size * 0.36} className={lit ? css.drawnLit : css.drawnKnot} />
                ) : (
                  <image href={ILLUSTRATION.woolKnot} x={-size / 2} y={-size / 2} width={size} height={size} className={lit ? css.lit : css.wool} onError={onArtError} />
                )}
                {current ? <circle r={knotSize * 0.66} fill="none" strokeWidth={2} className={css.here} /> : null}
              </g>
            );
          })}

          <path d={`M${CX - 14} ${CY + RY - 3}Q${CX} ${CY + RY + 4} ${CX + 14} ${CY + RY - 3}`} fill="none" strokeWidth={3} className={css.cord} />
          {artMissing ? (
            <circle cx={CX} cy={CY + RY + 11} r={8} className={css.drawnBead} />
          ) : (
            <>
              <image href={ILLUSTRATION.woodBead} x={CX - 10} y={CY + RY + 1} width={20} height={20} className={css.art} onError={onArtError} />
              <image href={ILLUSTRATION.ropeCross} x={CX - 50} y={CY + RY + 14} width={100} height={100} className={css.art} onError={onArtError} />
            </>
          )}
        </g>
      </svg>

      <span className={css.readout}>
        <span className={css.count}>{count}</span>
        <span className={classes(css.line, css.goal)}>of {goal}</span>
        {rounds && !reached ? (
          <span className={classes(css.line, css.round)}>
            Round {round} of {rounds}, knot {onRope + 1}
          </span>
        ) : null}
        <span className={css.line}>{reached ? "Glory to God" : "Tap to pray"}</span>
      </span>
    </button>
  );
}
