import { Link } from "react-router";
import { ChevronRight } from "@/components/icons";
import { currentPrayerHour } from "@/content/dailyPrayerSteps";
import { useDailyRhythm } from "@/lib/dailyHabits";
import { useNow } from "@/lib/prayerHours";
import css from "./DayTimeline.module.css";

// The day's practice set out like the order of the day in a prayer book: four lines, each a place to go with a chevron
// at the right, and a plain lowercase word beside it when it is said or when its hour has come. At midnight the words clear again: nothing
// carries over to the next day, so there is no streak to keep or lose. `skip` leaves out the hour the card above
// already offers, so the same prayer is not listed twice in a row.
export function DayTimeline({ skip }: { skip?: string }) {
  const now = useNow();
  const { today, lastNight } = useDailyRhythm();
  const hour = currentPrayerHour(now);
  const nightSaid = !!(lastNight?.prayers.night ?? today.prayers.night);
  const steps = [
    { key: "morning", label: "Morning prayers", to: "/pray?tab=daily&begin=morning", done: !!today.prayers.morning, current: hour === "morning" },
    { key: "readings", label: "The day's readings", to: "/read?read=daily", done: !!today.habits.reading, current: false },
    { key: "evening", label: "Evening prayers", to: "/pray?tab=daily&begin=evening", done: !!today.prayers.evening, current: hour === "evening" },
    { key: "night", label: "Night prayers", to: "/pray?tab=daily&begin=night", done: nightSaid, current: hour === "night" },
  ];
  const shown = steps.filter((step) => step.key !== skip);
  // The count is of the rows listed, so what a screen reader hears matches what is on the screen.
  const doneCount = shown.filter((step) => step.done).length;

  return (
    <nav aria-label={`Today's prayer: ${doneCount} of ${shown.length} said`} className={css.nav}>
      <ol className={css.order}>
        {shown.map((step) => {
          const status = step.done ? "said" : step.current ? "now" : "";
          return (
            <li key={step.key}>
              <Link
                to={step.to}
                aria-label={`${step.label}: ${step.done ? "said" : step.current ? "now" : "not yet"}`}
                className={css.row}
                data-current={step.current && !step.done ? "" : undefined}
                data-done={step.done ? "" : undefined}
              >
                <span className={css.label}>{step.label}</span>
                <span aria-hidden className={css.status}>{status}</span>
                <ChevronRight aria-hidden className={css.chevron} />
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
