import { Skeleton } from "@/components/ui/skeleton";
import { classes } from "@/lib/classes";
import css from "./TextSkeleton.module.css";

/** Placeholder lines shaped like the text that will replace them: square ends, a shorter last line. */
export function TextSkeleton({ lines = 3, heading = false, className }: { lines?: number; heading?: boolean; className?: string }) {
  // Square ends and a ragged right edge, like set text; the last line is shorter.
  const widths = ["100%", "91.67%", "83.33%", "75%"];
  return (
    <div aria-hidden className={classes(css.lines, className)}>
      {heading ? <Skeleton className={css.heading} /> : null}
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          className={css.line}
          style={{ width: index === lines - 1 && lines > 1 ? "58.33%" : widths[index % widths.length] }}
        />
      ))}
    </div>
  );
}
