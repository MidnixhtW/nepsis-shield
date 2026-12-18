import { Link } from "react-router";
import { Check } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { recommendedTime, type PrayerMode, type PrayerTime } from "@/content/dailyPrayerSteps";
import { prayerMinutes, savedPrayerMode } from "@/lib/prayerLength";
import { useDailyRhythm } from "@/lib/dailyHabits";
import { useFavorites } from "@/lib/favorites";
import { useNow } from "@/lib/prayerHours";
import { DayTimeline } from "@/components/app/DayTimeline";
import { useSettings } from "@/hooks/useSettings";
import { getTradition } from "@/lib/tradition";
import css from "./PrayNowCard.module.css";

const LABELS: Record<PrayerTime, { title: string }> = {
  morning: { title: "Morning prayers" },
  evening: { title: "Evening prayers" },
  night: { title: "Night prayers" },
};

// For a Western Rite user, Today leads to the Western office for the hour. `line` is the office's opening versicle;
// it opens the office itself and is not shown on the card.
const WESTERN: Record<PrayerTime, { title: string; line: string; to: string }> = {
  morning: { title: "Morning prayer", line: "O Lord, open thou our lips.", to: "/pray?tab=lauds-west" },
  evening: { title: "Evening prayer", line: "Let my prayer be set forth before thee as incense.", to: "/pray?tab=vespers-west" },
  night: { title: "Compline", line: "Into thy hands, O Lord, I commend my spirit.", to: "/pray?tab=compline-west" },
};

const NEXT: Record<PrayerTime, PrayerTime | null> = { morning: "evening", evening: "night", night: null };

const MODE_NAMES: Record<PrayerMode, string> = {
  short: "Short",
  standard: "Standard",
  long: "Longer",
  seraphim: "St. Seraphim's rule",
  watch: "The Watch rule",
};

// "about 2 minutes", with the figure in the heading face (the interface face draws a slashed zero).
function lengthFor(time: PrayerTime, mode: PrayerMode) {
  const minutes = prayerMinutes(time, mode);
  return minutes === 1 ? "about a minute" : <>about <span className="figures">{minutes}</span> minutes</>;
}

/** `lead`: the card is the first thing on Today (at night), so its title is the page's h1. */
export function PrayNowCard({ lead = false }: { lead?: boolean } = {}) {
  const Title = lead ? "h1" : "h2";
  const now = useNow();
  const rhythm = useDailyRhythm();
  const favorites = useFavorites();
  const time = recommendedTime(now);
  const mode = savedPrayerMode();
  const done = time === "night" ? !!(rhythm.lastNight?.prayers.night ?? rhythm.today.prayers.night) : !!rhythm.today.prayers[time];
  const next = NEXT[time];
  const { settings } = useSettings();
  const western = getTradition(settings) === "western-rite";
  const label = western ? WESTERN[time] : LABELS[time];
  const to = western ? WESTERN[time].to : `/pray?tab=daily&begin=${time}`;

  return (
    <section aria-labelledby="pray-now-title" className={css.section}>
      {/* Begin sits low, where the thumb rests. */}
      <div className={css.lead}>
        <div className={css.heading}>
          <Title id="pray-now-title" className={css.title}>
            {label.title}
          </Title>
          {done ? (
            <p className={css.meta}>
              {next ? `Said. ${(western ? WESTERN : LABELS)[next].title} come later today.` : "Said."}
            </p>
          ) : western ? null : (
            <p className={css.meta}>
              {MODE_NAMES[mode]}, {lengthFor(time, mode)}.{" "}
              <Link to="/pray?tab=daily" className={css.change}>
                Change length
              </Link>
            </p>
          )}
        </div>
        <Button asChild className={css.begin} variant={done ? "outline" : "default"}>
          <Link to={to}>
            {done ? <Check className={css.beginIcon} /> : null}
            {done ? "Pray again" : "Begin"}
          </Link>
        </Button>
      </div>
      {/* At night, one tap from the prayers into Sleep, the last thing the phone is for today. */}
      {time === "night" ? (
        <p className={css.sleep}>
          Then <Link to="/pray?tab=sleep" className={css.change}>Sleep</Link>, a few short prayers and the Jesus Prayer on a timer as you fall asleep.
        </p>
      ) : null}
      {/* The hour offered above is not listed again below it. A Western office is a different prayer, so it stays. */}
      <DayTimeline skip={western ? undefined : time} />
      {favorites.length ? (
        <nav aria-label="Favorites" className={css.favorites}>
          {favorites.slice(0, 6).map((favorite) => (
            <Link
              key={favorite.to}
              to={favorite.to}
              className={css.favorite}
            >
              {favorite.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </section>
  );
}
