import { Button } from "@/components/ui/button";
import { pauseReadAloud, resumeReadAloud, skipReadAloud, stopReadAloud, useReadAloud } from "@/lib/readAloud";
import { classes } from "@/lib/classes";
import css from "./ReadAloudBar.module.css";
import { Close, Pause, Play, SkipBack, SkipForward } from "@/components/icons";

// The small player above the tabs while something is being read aloud, so listening goes on as you move around.
export function ReadAloudBar({ className }: { className?: string }) {
  const { title, parts, index, playing, waiting } = useReadAloud();
  if (!title) return null;

  return (
    <div
      role="region"
      aria-label="Reading aloud"
      className={classes(css.bar, className)}
    >
      <div className={css.body}>
        <p className={css.title}>{title}</p>
        <p className={css.status} aria-live="polite">
          {waiting ? "Loading" : playing ? "Reading" : "Paused"}
          {/* A single prayer has no parts to count. */}
          {parts.length > 1 ? `, ${index + 1} of ${parts.length}` : null}
        </p>
      </div>
      {/* Sized for gloves: 56px for each control, 64px for pause and play, 8px apart. */}
      <Button type="button" variant="ghost" size="icon" className={css.control} aria-label="Back one part" disabled={index === 0} onClick={() => skipReadAloud(-1)}>
        <SkipBack />
      </Button>
      <Button type="button" variant="ghost" size="icon" className={css.playControl} aria-label={playing ? "Pause reading" : "Resume reading"} onClick={playing ? pauseReadAloud : resumeReadAloud}>
        {playing ? <Pause /> : <Play />}
      </Button>
      <Button type="button" variant="ghost" size="icon" className={css.control} aria-label="Forward one part" disabled={index >= parts.length - 1} onClick={() => skipReadAloud(1)}>
        <SkipForward />
      </Button>
      <Button type="button" variant="ghost" size="icon" className={css.control} aria-label="Stop reading" onClick={stopReadAloud}>
        <Close />
      </Button>
    </div>
  );
}
