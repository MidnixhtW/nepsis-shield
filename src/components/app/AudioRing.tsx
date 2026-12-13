import { useEffect, useState } from "react";
import { Pause, Play } from "@/components/icons";
import { playbackProgress, useReadAloud } from "@/lib/readAloud";
import { classes } from "@/lib/classes";
import css from "./AudioRing.module.css";

const STROKE = 3;

/**
 * A round play button whose ring fills as the recording plays. With the device voice (no recording to measure),
 * a short arc turns slowly instead, so it still shows that the prayer is being read.
 */
export function AudioRing({ on, onToggle, className, large = false }: { on: boolean; onToggle: () => void; className?: string; large?: boolean }) {
  // large: the main control of a listening session, 68 px, filled with the season's color.
  const SIZE = large ? 68 : 52;
  const RADIUS = (SIZE - STROKE) / 2;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const reading = useReadAloud();
  const [progress, setProgress] = useState<number | null>(null);

  useEffect(() => {
    if (!on || !reading.playing) return;
    let frame = 0;
    const tick = () => {
      setProgress(playbackProgress());
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [on, reading.playing]);

  const measured = on && progress !== null;
  const dash = measured ? CIRCUMFERENCE * (1 - progress) : CIRCUMFERENCE * 0.78;

  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "Stop reading" : "Read aloud"}
      onClick={onToggle}
      className={classes(
        css.ring,
        large ? css.ringLarge : css.ringSmall,
        className,
      )}
    >
      <svg aria-hidden width={SIZE} height={SIZE} className={classes(css.dial, on && !measured && css.dialTurning)}>
        <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" strokeWidth={STROKE} className={large ? css.trackLarge : css.trackSmall} />
        {on ? (
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dash}
            className={classes(large ? css.progressLarge : css.progressSmall, css.progress)}
          />
        ) : null}
      </svg>
      {on ? <Pause className={large ? css.iconLarge : css.iconSmall} /> : <Play className={large ? classes(css.playLarge, css.iconLarge) : classes(css.playSmall, css.iconSmall)} />}
    </button>
  );
}
