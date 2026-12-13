import { Card } from "@/components/ui/card";
import { useDailyRhythm } from "@/lib/dailyHabits";
import { classes } from "@/lib/classes";
import css from "./WeekDots.module.css";

// A quiet record of the last seven days. No streak number to protect: a missed day is simply an empty dot.
export function WeekDots() {
  const { week, weekActiveDays } = useDailyRhythm();

  return (
    <Card className={css.card}>
      <div className={css.header}>
        <h3 className={css.title}>This week</h3>
      </div>
      <ol className={css.days} aria-label={`Prayed on ${weekActiveDays} of the last 7 days`}>
        {week.map((day) => (
          <li key={day.key} className={css.day}>
            <span
              role="img"
              aria-label={`${day.weekday}: ${day.active ? "prayed" : "no record"}`}
              className={css.dot}
              data-active={day.active || undefined}
              data-today={day.isToday || undefined}
            />
            <span className={classes(css.weekday, day.isToday && css.weekdayToday)}>{day.weekday.slice(0, 2)}</span>
          </li>
        ))}
      </ol>
      <p className={css.note}>
        {weekActiveDays === 0
          ? "Each day you pray here, a dot fills in. There is nothing to keep up; begin again whenever you return."
          : "Glory to God for every day you prayed. If you missed one, begin again."}
      </p>
    </Card>
  );
}
