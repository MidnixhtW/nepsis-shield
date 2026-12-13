import { useEffect, useState } from "react";
import { classes } from "@/lib/classes";
import css from "./BreathingRing.module.css";

// The reset's own pattern: in for 4, hold for 2, out for 6. The ring grows, rests and shrinks with it (transform only,
// so it stays smooth on any phone), and the word beneath says which part of the breath it is. With reduced motion the
// ring keeps still and the words alone lead.
const PHASES = [
  { word: "Breathe in", seconds: 4 },
  { word: "Hold", seconds: 2 },
  { word: "Breathe out", seconds: 6 },
] as const;

export function BreathingRing() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setPhase((value) => (value + 1) % PHASES.length), PHASES[phase].seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [phase]);

  return (
    <div className={css.root} aria-hidden>
      <div className={css.rings}>
        <span className={classes("breath-ring", css.outer)} />
        <span className={css.inner} />
      </div>
      <p className={css.word}>{PHASES[phase].word}</p>
    </div>
  );
}
