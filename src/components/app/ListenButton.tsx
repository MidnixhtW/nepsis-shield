import { Play, Stop, Volume } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { classes } from "@/lib/classes";
import { clipUrl, useReader } from "@/lib/narration";
import { spokenText } from "@/lib/narrationText";
import { canPlayItems, resumeReadAloud, startNarration, stopReadAloud, useReadAloud, type ReadAloudPart } from "@/lib/readAloud";
import css from "./ListenButton.module.css";

/** One spoken part: the chosen reader's recording of these lines (Abba's when that reader has none), else the device voice. */
function listenPart(reader: ReturnType<typeof useReader>[0], lines: string[]): ReadAloudPart {
  return { text: spokenText(lines), audio: clipUrl(reader, lines) };
}

type ListenButtonProps = {
  /** The prayer's name: shown in the player bar and read as "Listen to <name>". */
  name: string;
  /** The lines exactly as shown on screen. Nothing is added, so the recording is the same one the daily prayers play. */
  lines?: string[];
  /** A sequence said one after another, such as the steps of a family prayer. */
  sequence?: string[][];
  /** Parts already built, for a caller that looks up its recording another way. */
  parts?: ReadAloudPart[];
  /** "start": on its own line, its icon in line with the text below. "end": at the end of a heading row. "none": centred or placed by the caller. */
  placement?: "start" | "end" | "none";
  className?: string;
};

// A small, quiet Listen button for a prayer, through the one shared narration player.
export function ListenButton({ name, lines, sequence, parts, placement = "start", className }: ListenButtonProps) {
  const [reader] = useReader();
  const reading = useReadAloud();
  const items = parts ?? (sequence ?? (lines ? [lines] : [])).filter((part) => part.length).map((part) => listenPart(reader, part));
  if (!canPlayItems(items)) return null;
  // This prayer is in the player: sounding, paused from the player bar, or waiting for its recording to load.
  const active = reading.title === name;
  const paused = active && !reading.playing;
  const waiting = active && reading.playing && reading.waiting;
  const label = !active ? "Listen" : paused ? "Resume" : waiting ? "Loading" : "Stop";
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={classes(css.listen, placement === "start" && css.start, placement === "end" && css.end, className)}
      aria-label={!active ? `Listen to ${name}` : paused ? `Resume ${name}` : `Stop listening to ${name}`}
      aria-busy={waiting || undefined}
      onClick={() => (!active ? startNarration(name, items) : paused ? resumeReadAloud() : stopReadAloud())}
    >
      {!active ? <Volume /> : paused ? <Play /> : <Stop className={classes(waiting && css.waiting)} />}
      <span className={css.label}>{label}</span>
    </Button>
  );
}
