import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { recommendedTime, type PrayerMode, type PrayerTime } from "@/content/dailyPrayerSteps";
import { prayerMinutes, savedPrayerMode } from "@/lib/prayerLength";
import { useDailyRhythm } from "@/lib/dailyHabits";
import { useNow } from "@/lib/prayerHours";
import { useSettings } from "@/hooks/useSettings";
import { getTradition } from "@/lib/tradition";
import css from "./PrayNowCard.module.css";

const LABELS: Record<PrayerTime, string> = {
  morning: "Morning prayers",
  evening: "Evening prayers",
  night: "Night prayers",
};

// For a Western Rite user, Today leads to the Western office for the hour.
const WESTERN: Record<PrayerTime, { title: string; to: string }> = {
  morning: { title: "Morning prayer", to: "/pray?tab=lauds-west" },
  evening: { title: "Evening prayer", to: "/pray?tab=vespers-west" },
  night: { title: "Compline", to: "/pray?tab=compline-west" },
};

// The short prayers are where everyone starts, so only a length the person chose is named.
const CHOSEN_LENGTH: Record<Exclude<PrayerMode, "short">, string> = {
  standard: "Standard",
  long: "Longer",
  seraphim: "St. Seraphim's rule",
  watch: "The Watch rule",
};

const NEXT: Record<PrayerTime, PrayerTime | null> = { morning: "evening", evening: "night", night: null };

/** "Begin morning prayers", "Begin Compline": the hours in lower case after the verb, the name of an office as it is. */
const afterVerb = (title: string) => (title === "Compline" ? title : title.charAt(0).toLowerCase() + title.slice(1));

/**
 * The prayer for the hour: the one filled button on Today, and under it how long it takes. Once said, the button goes
 * quiet and the line says what comes next.
 */
export function PrayNowCard() {
  const now = useNow();
  const rhythm = useDailyRhythm();
  const { settings } = useSettings();
  const time = recommendedTime(now);
  const done = time === "night" ? !!(rhythm.lastNight?.prayers.night ?? rhythm.today.prayers.night) : !!rhythm.today.prayers[time];
  const western = getTradition(settings) === "western-rite";
  const titleOf = (hour: PrayerTime) => (western ? WESTERN[hour].title : LABELS[hour]);
  const title = titleOf(time);
  const next = NEXT[time];
  const to = western ? WESTERN[time].to : `/pray?tab=daily&begin=${time}`;
  const mode = savedPrayerMode();
  const minutes = prayerMinutes(time, mode);
  const about = mode === "short" ? "About " : `${CHOSEN_LENGTH[mode]}, about `;
  // The figure is in the heading face (the interface face draws a slashed zero).
  const length = minutes === 1 ? `${about}a minute` : <>{about}<span className="figures">{minutes}</span> minutes</>;

  return (
    <section aria-labelledby="pray-now-title" className={css.pray}>
      <h2 id="pray-now-title" className="sr-only">
        {title}
      </h2>
      <Button asChild size="lg" variant={done ? "outline" : "default"} className={css.begin}>
        <Link to={to}>
          {done ? "Pray again: " : "Begin "}
          {afterVerb(title)}
        </Link>
      </Button>
      {done || !western ? (
        <div className={css.row}>
          <p>{done ? (next ? `Said. ${titleOf(next)} later today.` : "Said.") : length}</p>
          {done ? null : (
            <Link to="/pray?tab=daily" className={css.link}>
              Change length
            </Link>
          )}
        </div>
      ) : null}
      {/* At night, one tap from the prayers into Sleep, the last thing the phone is for today. */}
      {time === "night" ? (
        <p className={css.sleep}>
          Then <Link to="/pray?tab=sleep" className={css.link}>Sleep</Link>, a few short prayers and the Jesus Prayer on a timer as you fall asleep.
        </p>
      ) : null}
    </section>
  );
}
