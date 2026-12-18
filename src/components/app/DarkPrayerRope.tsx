import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { canVibrate, knotHaptic, markerHaptic } from "@/lib/haptics";
import { darkClickOn, enterDarkSound, leaveDarkSound } from "@/lib/ropeSound";
import { classes } from "@/lib/classes";
import { useWakeLock } from "@/lib/wakeLock";
import css from "./DarkPrayerRope.module.css";

/**
 * Watchfulness mode: the whole screen goes pure black (OLED pixels off, night vision kept) and any tap counts a knot.
 * A firm pulse marks every `every` knots so the count can be kept without looking. Hold anywhere for a second, or press
 * Escape, or press Leave, to leave. The screen is kept awake while it is open.
 */
export function DarkPrayerRope({
  count,
  every,
  onKnot,
  onClose,
  isMarker,
  haptics = true,
  shownLabel,
  footer,
  name = "Prayer rope",
  unit = "knots",
  goal = 0,
}: {
  count: number;
  every: number;
  onKnot: () => void;
  onClose: () => void;
  /** Overrides the every-N rule for which count gets the firm pulse. */
  isMarker?: (count: number) => boolean;
  /** Off when the caller plays its own haptics. */
  haptics?: boolean;
  /** Shown in place of the bare number when the count is revealed. */
  shownLabel?: string;
  footer?: string;
  name?: string;
  unit?: string;
  /** The rule's number, when one is set, so the end is announced. */
  goal?: number;
}) {
  const [showCount, setShowCount] = useState(false);
  const holdTimer = useRef<number | null>(null);
  const held = useRef(false);
  const screenRef = useRef<HTMLDivElement>(null);

  // Take focus on open and keep the page underneath out of reach. On close, focus goes back to the button that opened it.
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const root = document.getElementById("root");
    root?.setAttribute("inert", "");
    screenRef.current?.focus();
    return () => {
      root?.removeAttribute("inert");
      opener?.focus();
    };
  }, []);

  useWakeLock(true);

  // Taps and pulses in the dark follow the dark sound switch (on by default where the phone cannot vibrate).
  useEffect(() => {
    enterDarkSound(darkClickOn(canVibrate()));
    return leaveDarkSound;
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      // A focused button (Show count, Leave) handles its own Space and Enter.
      if (event.target instanceof HTMLButtonElement) return;
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        onKnot();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, onKnot]);

  // The pulse follows the count, so a knot that lands on a marker gets the firm pulse instead of the small bump.
  const previous = useRef(count);
  useEffect(() => {
    if (haptics && count > previous.current) {
      if (isMarker ? isMarker(count) : count % every === 0) markerHaptic();
      else knotHaptic();
    }
    previous.current = count;
  }, [count, every, haptics, isMarker]);

  // Screen readers hear the count every ten and at the end of the rule, not on every knot.
  const spoken = count > 0 && (count % 10 === 0 || count === goal) ? `${count} ${unit}` : null;
  const [announcement, setAnnouncement] = useState("");
  useEffect(() => {
    if (spoken) setAnnouncement(spoken);
  }, [spoken]);

  function startHold() {
    held.current = false;
    holdTimer.current = window.setTimeout(() => {
      held.current = true;
      onClose();
    }, 900);
  }

  function endHold() {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
    if (!held.current) onKnot();
  }

  function cancelHold() {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
  }

  return createPortal(
    <div
      ref={screenRef}
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
      aria-label={`${name}, dark mode. ${count} ${unit}.`}
      aria-describedby="dark-rope-hint"
      className={css.screen}
      style={{ WebkitTapHighlightColor: "transparent" }}
      onPointerDown={startHold}
      onPointerUp={endHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onContextMenu={(event) => event.preventDefault()}
    >
      <div className={css.layout}>
        <p id="dark-rope-hint" className={css.hint}>
          Tap anywhere. Hold to leave.
          <span className="sr-only"> Space or Enter counts. Escape leaves.</span>
        </p>
        <p aria-live="off" className={classes(css.count, css.dim)}>{showCount ? (shownLabel ?? count) : ""}</p>
        <p className={css.footer}>{footer ?? `A pulse every ${every}`}</p>
      </div>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      {/* A plain way out for anyone who cannot hold, in the same deep red so the screen stays dark. */}
      <button
        type="button"
        className={classes(css.toggle, css.leave)}
        onPointerDown={(event) => event.stopPropagation()}
        onPointerUp={(event) => event.stopPropagation()}
        onClick={onClose}
      >
        Leave
      </button>
      <button
        type="button"
        className={css.toggle}
        onPointerDown={(event) => event.stopPropagation()}
        onPointerUp={(event) => event.stopPropagation()}
        onClick={() => setShowCount((value) => !value)}
      >
        {showCount ? "Hide count" : "Show count"}
      </button>
    </div>,
    document.body,
  );
}
