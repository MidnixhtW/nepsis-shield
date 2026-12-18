import { useState } from "react";
import { Link } from "react-router";
import { format } from "date-fns";
import { recommendedTime, type PrayerMode, type PrayerTime } from "@/content/dailyPrayerSteps";
import { GREAT_FEASTS } from "@/content/greatFeasts";
import { prayerMinutes, savedPrayerMode } from "@/lib/prayerLength";
import { useDailyRhythm } from "@/lib/dailyHabits";
import { useNow } from "@/lib/prayerHours";
import { useSettings } from "@/hooks/useSettings";
import { getTradition } from "@/lib/tradition";
import { dayIcon, type DayIcon } from "@/lib/dayIcon";
import { addDays, currentSeason, dateOnly, nextSeason, type ChurchCalendar, type SeasonInstance } from "@/lib/fastingSeasons";
import { GUIDE_FASTS, nextFeastDate } from "@/lib/churchGuide";
import type { DailyData } from "@/lib/orthocal";
import { FeaturedCarousel, FeatureSlide } from "@/components/app/FeaturedCarousel";
import css from "./FeaturedCarousel.module.css";
import own from "./PrayNowCard.module.css";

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

// The Pantocrator holds the open Gospel, so he stands on the readings card. A real icon, like every holy image here:
// the Sinai icon, cropped, with the same credit as the day's icon of the Pantocrator.
const READINGS_ICON = { src: "/icons/tiles/pantocrator.webp", width: 420, height: 560, alt: "Icon of Christ Pantocrator holding the Gospel" };
const READINGS_CREDIT = { credit: "Christ Pantocrator, 6th c., Sinai", sourceUrl: "https://commons.wikimedia.org/wiki/File:Spas_vsederzhitel_sinay.jpg" };

/** The icon's credit under a card's frame, linked to its page on Commons. */
function Credit({ icon }: { icon: Pick<DayIcon, "credit" | "sourceUrl"> }) {
  return (
    <p className={own.credit}>
      <a href={icon.sourceUrl} target="_blank" rel="noopener noreferrer" className={own.creditLink}>
        Icon: {icon.credit}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </p>
  );
}

// "about 2 minutes", with the figure in the heading face (the interface face draws a slashed zero).
function lengthFor(time: PrayerTime, mode: PrayerMode) {
  const minutes = prayerMinutes(time, mode);
  return minutes === 1 ? "about a minute" : <>about <span className="figures">{minutes}</span> minutes</>;
}

function picture(icon: Pick<DayIcon, "imageUrl" | "alt" | "width" | "height">) {
  return { src: icon.imageUrl, alt: icon.alt, width: icon.width, height: icon.height };
}

/**
 * The first featured card on Today: the prayer for the hour, with the day's icon filling the gold frame and Begin as
 * the round button at the end of its band. Its title is an h2 under Today's own h1.
 */
export function PrayNowCard({ today, calendar }: { today?: Date; calendar?: ChurchCalendar } = {}) {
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
  // If the day's icon cannot load, the Pantocrator stands in: still a real icon, never an empty frame.
  const [failed, setFailed] = useState(false);
  const shown = failed ? { ...READINGS_ICON, alt: "Icon of Christ Pantocrator" } : picture(icon);

  const line = done
    ? next
      ? `Said. ${(western ? WESTERN : LABELS)[next].title} later today.`
      : "Said."
    : western
      ? undefined
      : (
          <>
            {MODE_NAMES[mode]}, {lengthFor(time, mode)}.{" "}
            <Link to="/pray?tab=daily" className={css.lineLink}>Change length</Link>
          </>
        );

  return (
    <FeatureSlide
      titleId="pray-now-title"
      tag="Now"
      title={label.title}
      line={line}
      picture={{ ...shown, priority: true, onError: failed ? undefined : () => setFailed(true) }}
      action={{ to, label: done ? `Pray again: ${label.title}` : `Begin ${label.title}`, kind: done ? "done" : "begin" }}
      foot={
        <>
          <Credit icon={failed ? READINGS_CREDIT : icon} />
          {/* At night, one tap from the prayers into Sleep, the last thing the phone is for today. */}
          {time === "night" ? (
            <p className={css.footLine}>
              Then <Link to="/pray?tab=sleep" className={css.footLink}>Sleep</Link>, a few short prayers and the Jesus Prayer on a timer
              as you fall asleep.
            </p>
          ) : null}
        </>
      }
    />
  );
}

function capitalize(text: string) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

const ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];

// The icon of the feast a fast leads to (Great Lent keeps the Ladder, its own icon).
function fastIcon(season: SeasonInstance, calendar: ChurchCalendar) {
  return season.id === "great-lent" ? dayIcon(season.start, calendar) : dayIcon(addDays(season.end, 1), calendar);
}

/** The fast under way, or the next one, with its page and one line. Null in the Paschal season's gap with none near. */
function fastSlide(today: Date, calendar: ChurchCalendar) {
  const active = currentSeason(today, calendar);
  if (active && GUIDE_FASTS.includes(active.season.id)) {
    const week = active.season.id === "holy-week" ? "" : ORDINALS[Math.min(Math.floor(active.index / 7), ORDINALS.length - 1)];
    return {
      season: active.season,
      tag: "Fast",
      line: week ? `${capitalize(week)} week` : "To Pascha",
    };
  }
  const upcoming = nextSeason(today, calendar);
  if (upcoming && GUIDE_FASTS.includes(upcoming.season.id)) {
    return { season: upcoming.season, tag: "Coming", line: `Begins ${format(upcoming.season.start, "MMMM d")}` };
  }
  return null;
}

/** True when the fast card names the fast under way, so the day's block under the cards need not name it again. */
export function featuredShowsSeason(today: Date, calendar: ChurchCalendar) {
  return fastSlide(today, calendar)?.tag === "Fast";
}

/** A Great Feast kept today, with its page. */
function feastToday(today: Date, calendar: ChurchCalendar) {
  const day = dateOnly(today).getTime();
  return GREAT_FEASTS.find((feast) => nextFeastDate(feast, today, calendar).getTime() === day) ?? null;
}

/**
 * Today's featured cards: the prayer for the hour, today's readings, the fast (under way or next), and the feast when
 * there is one. Every picture is a real icon.
 */
export function TodayFeatured({ today, calendar, data }: { today: Date; calendar: ChurchCalendar; data?: DailyData }) {
  const passages = data
    ? [data.readings.epistle, data.readings.gospel]
        .filter(Boolean)
        .map((reading) => reading?.display ?? reading?.short_display ?? reading?.description)
        .filter(Boolean)
        .join(" and ")
    : "";
  const fast = fastSlide(today, calendar);
  const feast = feastToday(today, calendar);
  const slides = [
    { key: "pray", name: "The prayer for now", node: <PrayNowCard today={today} calendar={calendar} /> },
    {
      key: "readings",
      name: "Daily readings",
      node: (
        <FeatureSlide
          titleId="featured-readings"
          tag="Today"
          title="Daily readings"
          line={passages || "The Epistle and the Gospel"}
          picture={READINGS_ICON}
          foot={<Credit icon={READINGS_CREDIT} />}
          action={{ to: "/read?read=daily", label: "Open Daily readings", kind: "open" }}
        />
      ),
    },
  ];
  if (fast) {
    const icon = fastIcon(fast.season, calendar);
    slides.push({
      key: "fast",
      name: fast.season.name,
      node: (
        <FeatureSlide
          titleId="featured-fast"
          tag={fast.tag}
          title={fast.season.name}
          line={fast.line}
          picture={picture(icon)}
          foot={<Credit icon={icon} />}
          action={{ to: `/fasts/${fast.season.id}`, label: `Open ${fast.season.name}`, kind: "open" }}
        />
      ),
    });
  }
  if (feast) {
    const icon = dayIcon(today, calendar);
    slides.push({
      key: "feast",
      name: feast.name,
      node: (
        <FeatureSlide
          titleId="featured-feast"
          tag={feast.slug === "pascha" ? "Feast of feasts" : "Great Feast"}
          title={feast.name}
          line={feast.greeting?.greeting}
          picture={picture(icon)}
          foot={<Credit icon={icon} />}
          action={{ to: `/feasts/${feast.slug}`, label: `Open ${feast.name}`, kind: "open" }}
        />
      ),
    });
  }
  return <FeaturedCarousel slides={slides} />;
}
