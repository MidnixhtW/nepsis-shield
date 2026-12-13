import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { WoodBead, WoolKnot } from "@/components/app/RopeArt";
import css from "./RopeTrack.module.css";

const SPACING = 52; // pixels of pull per knot
const SHOWN = 3; // knots shown above and below the current one

// A prayer rope you pull: drag down with the thumb and each knot that crosses the gold line counts one, settling into
// place with a small spring. Marker beads (every `every` knots) are larger and carry a cross. Keyboard: Down arrow or
// Space counts a knot. Pulling up does nothing, as on a real rope.
export function RopeTrack({
  count,
  every,
  onKnot,
  locked = false,
  stopAtMarker = false,
}: {
  count: number;
  every: number;
  onKnot: () => void;
  /** While the marker bead is held for its pause, the rope does not move. */
  locked?: boolean;
  /** Stop the pull at a marker bead, so its pause cannot be pulled past. */
  stopAtMarker?: boolean;
}) {
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<number | null>(null);
  const used = useRef(0);

  useEffect(() => {
    if (locked) {
      start.current = null;
      setDragging(false);
      setOffset(0);
    }
  }, [locked]);

  function down(event: PointerEvent<HTMLDivElement>) {
    if (locked) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = event.clientY;
    used.current = 0;
    setDragging(true);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (start.current === null || locked) return;
    const pulled = event.clientY - start.current;
    let counted = 0;
    while (pulled - used.current >= SPACING) {
      used.current += SPACING;
      onKnot();
      counted += 1;
      // A marker stops the pull until its pause is kept; the parent then sets `locked`.
      if (stopAtMarker && (count + counted) % every === 0) {
        start.current = null;
        setDragging(false);
        setOffset(0);
        return;
      }
    }
    // A little give when pulled up, none past that.
    setOffset(Math.max(-10, pulled - used.current));
  }

  function up() {
    start.current = null;
    setDragging(false);
    setOffset(0);
  }

  function key(event: KeyboardEvent<HTMLDivElement>) {
    if (locked) return;
    if (event.key === "ArrowDown" || event.key === " ") {
      event.preventDefault();
      onKnot();
    }
  }

  const knots = [];
  for (let k = count - SHOWN; k <= count + SHOWN + 1; k += 1) {
    if (k < 0) continue;
    const marker = k > 0 && k % every === 0;
    const current = k === count;
    knots.push(
      <div
        key={k}
        aria-hidden
        className={css.knot}
        style={{ transform: `translate(-50%, -50%) translateY(${-(k - count) * SPACING}px)` }}
      >
        {/* Knots already prayed sit below the line and catch a little gold; a marker is an amber wood bead. */}
        {marker ? <WoodBead size={34} current={current} /> : <WoolKnot size={46} lit={k < count} current={current} />}
      </div>,
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={locked ? "Prayer rope, held at the marker" : `Prayer rope, ${count} knots. Pull down to count a knot, or press the down arrow.`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={key}
      data-locked={locked || undefined}
      className={css.track}
    >
      {/* The cord, and the gold line a knot crosses to count. */}
      <div aria-hidden className={css.cord} />
      <div aria-hidden className={css.line} />
      <div
        className={css.knots}
        style={{
          transform: `translateY(${offset}px)`,
          transition: dragging ? "none" : "transform 360ms cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}
      >
        {knots}
      </div>
      <p aria-hidden className={css.hint}>
        {locked ? "" : "Pull down"}
      </p>
    </div>
  );
}

const HOLD_MS = 1500;

// At a marker bead: press and hold the cross while a ring fills, one breath, before the rope moves on.
export function HoldToContinue({ onDone }: { onDone: () => void }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | null>(null);

  function begin() {
    setHolding(true);
    timer.current = window.setTimeout(() => {
      setHolding(false);
      onDone();
    }, HOLD_MS);
  }

  function end() {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    setHolding(false);
  }

  useEffect(() => () => end(), []);

  const circumference = 2 * Math.PI * 30;
  return (
    <div className={css.hold}>
      <button
        type="button"
        aria-label="Hold to continue"
        onPointerDown={begin}
        onPointerUp={end}
        onPointerLeave={end}
        onPointerCancel={end}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onDone();
          }
        }}
        onContextMenu={(event) => event.preventDefault()}
        className={css.holdButton}
      >
        <svg viewBox="0 0 72 72" className={css.holdRing} aria-hidden>
          <circle cx="36" cy="36" r="30" fill="none" stroke="hsl(var(--border))" strokeWidth="3" />
          <circle
            cx="36"
            cy="36"
            r="30"
            fill="none"
            stroke="hsl(var(--brass))"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={circumference}
            data-holding={holding || undefined}
            className={css.holdFill}
            style={{
              strokeDashoffset: holding ? 0 : circumference,
              transitionDuration: holding ? `${HOLD_MS}ms` : undefined,
            }}
          />
        </svg>
        <svg viewBox="0 0 24 24" className={css.cross} fill="none" aria-hidden>
          <path d="M12 3v18M9 6h6M7 10h10M9 16l6 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
      <p className={css.holdHint}>A marker. Hold the cross for one breath, then go on.</p>
    </div>
  );
}
