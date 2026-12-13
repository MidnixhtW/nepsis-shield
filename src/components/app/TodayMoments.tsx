import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "@/components/icons";
import { classes } from "@/lib/classes";
import css from "./TodayMoments.module.css";

/** At most this many of the day's occasional cards show before the rest fold away. */
const MAX_VISIBLE = 2;

export type TodayMoment = { id: string; label: string; node: ReactNode };

// The occasional Today cards (feast, name day, fasting season, memorials) in priority order.
// Each card decides for itself whether it has anything to say, so this measures which ones rendered,
// shows the first two and folds the rest behind one "Also today" line. Folded cards stay mounted,
// so their background work (like rolling reminders forward) keeps running.
export function TodayMoments({ moments }: { moments: TodayMoment[] }) {
  const container = useRef<HTMLDivElement>(null);
  const [present, setPresent] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const ids = moments.map((moment) => moment.id).join(",");

  useLayoutEffect(() => {
    const root = container.current;
    if (!root) return;
    const measure = () => {
      const rendered = Array.from(root.querySelectorAll<HTMLElement>(":scope > [data-moment]"))
        .filter((slot) => slot.childElementCount > 0)
        .map((slot) => slot.dataset.moment!);
      setPresent((previous) => (previous.join(",") === rendered.join(",") ? previous : rendered));
    };
    measure();
    const observer = new MutationObserver(measure);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [ids]);

  const folded = present.slice(MAX_VISIBLE);
  const foldedLabels = moments.filter((moment) => folded.includes(moment.id)).map((moment) => moment.label);

  return (
    <div ref={container} className={css.moments}>
      {moments.map((moment) => (
        <div key={moment.id} data-moment={moment.id} className={folded.includes(moment.id) && !open ? css.slotFolded : css.slot}>
          {moment.node}
        </div>
      ))}
      {folded.length ? (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className={css.more}
        >
          <span className={css.moreText}>
            <span className={css.moreLabel}>{open ? "Show less" : "Also today"}</span>
            {open ? null : <span className={css.moreList}>, {foldedLabels.join(", ")}</span>}
          </span>
          <ChevronDown className={classes(css.chevron, open && css.chevronOpen)} />
        </button>
      ) : null}
    </div>
  );
}
