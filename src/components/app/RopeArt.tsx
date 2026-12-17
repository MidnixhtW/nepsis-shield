import { useState } from "react";
import { classes } from "@/lib/classes";
import { ILLUSTRATION, LIT_KNOT } from "@/lib/illustrations";
import css from "./RopeArt.module.css";

// Single knots and beads of the prayer rope, for places that show them one at a time (the rope you pull). They are the
// same ElevenLabs photographs the whole rope in PrayerRopeLoop uses: black wool knots and amber wood beads.

// When a photograph cannot load (offline before it was cached), a plain drawn knot or bead stands in for it, not a
// broken image. The colours are the rope's own: black wool and amber wood.
function DrawnUnit({ size, fill }: { size: number; fill: string }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 10 10" className={css.picture}>
      <circle cx={5} cy={5} r={3.6} fill={fill} />
    </svg>
  );
}

function Here({ size }: { size: number }) {
  return <span aria-hidden className={css.here} style={{ width: size * 1.28, height: size * 1.28 }} />;
}

export function WoolKnot({ size = 26, lit = false, current = false }: { size?: number; lit?: boolean; current?: boolean }) {
  const [missing, setMissing] = useState(false);
  return (
    <span className={css.unit} style={{ width: size, height: size }}>
      {current ? <Here size={size} /> : null}
      {missing ? (
        <DrawnUnit size={size} fill={lit ? "#d8b26a" : "#0e0e10"} />
      ) : (
        <img src={ILLUSTRATION.woolKnot} alt="" aria-hidden width={size} height={size} draggable={false} className={classes(css.picture, css.wool)} style={lit ? { filter: LIT_KNOT } : undefined} onError={() => setMissing(true)} />
      )}
    </span>
  );
}

export function WoodBead({ size = 22, current = false }: { size?: number; current?: boolean }) {
  const [missing, setMissing] = useState(false);
  return (
    <span className={css.unit} style={{ width: size, height: size }}>
      {current ? <Here size={size} /> : null}
      {missing ? (
        <DrawnUnit size={size} fill="#a8733f" />
      ) : (
        <img src={ILLUSTRATION.woodBead} alt="" aria-hidden width={size} height={size} draggable={false} className={css.picture} onError={() => setMissing(true)} />
      )}
    </span>
  );
}
