import { useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { Check, Play } from "@/components/icons";
import { ThreeBarCrossIcon } from "@/components/app/OrthodoxMotifs";
import { recommendedTime, type PrayerMode, type PrayerTime } from "@/content/dailyPrayerSteps";
import { prayerMinutes, savedPrayerMode } from "@/lib/prayerLength";
import { useDailyRhythm } from "@/lib/dailyHabits";
import { useNow } from "@/lib/prayerHours";
import { useSettings } from "@/hooks/useSettings";
import { getTradition } from "@/lib/tradition";
import { dayIcon } from "@/lib/dayIcon";
import type { ChurchCalendar } from "@/lib/fastingSeasons";
import { classes } from "@/lib/classes";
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

/**
 * The first thing on Today: the prayer for the hour as one large card. Its picture is the day's icon, whole, on a flat
 * plate in the theme's colours, with Begin beside it on the plate, so no button or word covers a holy face. Under the
 * plate, the prayer's name and one line of its length. `lead`: the card's title is the page's h1.
 */
export function PrayNowCard({ lead = false, today, calendar }: { lead?: boolean; today?: Date; calendar?: ChurchCalendar } = {}) {
  const Title = lead ? "h1" : "h2";
  const now = useNow();
  const rhythm = useDailyRhythm();
  const time = recommendedTime(now);
  const mode = savedPrayerMode();
  const done = time === "night" ? !!(rhythm.lastNight?.prayers.night ?? rhythm.today.prayers.night) : !!rhythm.today.prayers[time];
  const next = NEXT[time];
  const { settings } = useSettings();
  const western = getTradition(settings) === "western-rite";
  const label = western ? WESTERN[time] : LABELS[time];
  const to = western ? WESTERN[time].to : `/pray?tab=daily&begin=${time}`;
  const icon = dayIcon(today ?? now, calendar ?? settings.calendarMode);
  const [failed, setFailed] = useState(false);

  return (
    <section aria-labelledby="pray-now-title" className={css.section}>
      <div className={css.card}>
        {/* The title comes first for a screen reader, so focus on it is followed by Begin; the picture is drawn above it. */}
        <Title id="pray-now-title" className={css.title}>
          {label.title}
        </Title>
        <div className={css.plate}>
          {failed ? (
            <span className={css.motif}>
              <ThreeBarCrossIcon className={css.motifIcon} />
            </span>
          ) : (
            <img
              src={icon.imageUrl}
              alt={icon.alt}
              width={icon.width}
              height={icon.height}
              decoding="async"
              // Usually the largest thing on the first screen, so the browser fetches it before other images.
              fetchPriority="high"
              // A definite size before the file arrives, so nothing below jumps when it loads.
              style={{ "--icon-ratio": (icon.height / icon.width).toFixed(4) } as CSSProperties}
              onError={() => setFailed(true)}
              className={classes("icon-panel", css.icon)}
            />
          )}
          {/* The one main action on Today, in red, low on the plate where the thumb rests. */}
          <Link to={to} className={classes(css.begin, done && css.beginDone)}>
            {done ? <Check className={css.beginIcon} /> : <Play className={css.beginIcon} />}
            <span className={css.beginLabel}>{done ? "Pray again" : "Begin"}</span>
          </Link>
        </div>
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
      {/* At night, one tap from the prayers into Sleep, the last thing the phone is for today. */}
      {time === "night" ? (
        <p className={css.sleep}>
          Then <Link to="/pray?tab=sleep" className={css.change}>Sleep</Link>, a few short prayers and the Jesus Prayer on a timer as you fall asleep.
        </p>
      ) : null}
    </section>
  );
}
