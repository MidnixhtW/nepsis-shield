import { Link } from "react-router";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import type { PrayerTime } from "@/content/dailyPrayerSteps";
import { useDailyCalendar } from "@/hooks/useDailyCalendar";
import { sayingAfterPrayer } from "@/content/fathersSayings";
import { classes } from "@/lib/classes";
import css from "./PrayerFinished.module.css";

const NEXT_LINE: Record<PrayerTime, string> = {
  morning: "Evening prayers come later today.",
  evening: "Night prayers come before sleep.",
  night: "Rest in peace. Morning prayers will be here when you wake.",
};

// Common prayer, not a count of who else is praying.
const CHURCH_LINE: Record<PrayerTime, string> = {
  morning: "The Church prays these same prayers this morning, in every land and language.",
  evening: "The Church prays these same prayers this evening, in every land and language.",
  night: "The Church prays these same prayers tonight, in every land and language.",
};

/** The quiet screen after the last step of prayer: glory to God, the Church praying alongside, today's feast or saint, what comes next. */
export function PrayerFinished({ time, prayerName, onDone }: { time: PrayerTime; prayerName: string; onDone: () => void }) {
  const { query } = useDailyCalendar();
  const saint = query.data?.saints[0];
  // A different saying after each prayer of the day.
  const spark = sayingAfterPrayer(new Date(), time);

  return (
    <div className={css.root}>
      <div className={css.scroll}>
        <div className={css.body}>
          <Dialog.Title className={css.title}>Glory to God</Dialog.Title>
          <p className={css.prayed}>You have prayed the {prayerName}.</p>
          <p className={classes("scripture-text", css.church)}>{CHURCH_LINE[time]}</p>
          <figure className={css.word}>
            <p className={css.wordLabel}>A word for the road</p>
            <blockquote className={classes("scripture-text", css.saying)}>{spark.text}</blockquote>
            <figcaption className={css.who}>{spark.who}</figcaption>
          </figure>
          {saint ? (
            <p className={css.saint}>
              Today: <span className={css.saintName}>{saint}</span>.
            </p>
          ) : null}
          <p className={css.next}>{NEXT_LINE[time]}</p>
        </div>
      </div>
      <footer className={css.footer}>
        <div className={css.actions}>
          <Button asChild variant="outline" className={css.readings}>
            <Link to="/read?read=daily" onClick={onDone}>
              Today's readings
            </Link>
          </Button>
          <Button type="button" className={css.done} onClick={onDone}>
            Done
          </Button>
        </div>
      </footer>
    </div>
  );
}
