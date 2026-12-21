import { useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { format } from "date-fns";
import { ShareDayButton, fastBadge } from "@/components/app/DayIconBanner";
import { GREAT_FEASTS } from "@/content/greatFeasts";
import { GUIDE_FASTS, nextFeastDate } from "@/lib/churchGuide";
import { dayIcon, todayHeading } from "@/lib/dayIcon";
import { currentSeason, dateOnly, nextSeason, type ChurchCalendar } from "@/lib/fastingSeasons";
import type { DailyData } from "@/lib/orthocal";
import { clockDate, clockTime, prayerHourName, useNow } from "@/lib/prayerHours";
import { useResponderMode } from "@/lib/responderMode";
import css from "./TodayDay.module.css";

/** Say that a fast is coming once it is this close. */
const COMING_DAYS = 14;

const sentence = (text: string) => (text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}.` : "");

/** The page for the day: a Great Feast kept today, else the fast under way. Undefined on an ordinary day. */
function pageForDay(today: Date, calendar: ChurchCalendar) {
  const day = dateOnly(today).getTime();
  const feast = GREAT_FEASTS.find((item) => nextFeastDate(item, today, calendar).getTime() === day);
  if (feast) return `/feasts/${feast.slug}`;
  const active = currentSeason(today, calendar);
  return active && GUIDE_FASTS.includes(active.season.id) ? `/fasts/${active.season.id}` : undefined;
}

// The top of Today, like the head of a page in a church calendar: the day's icon, whole and never cropped, with its
// credit; the date; the feast, season or saint; then one line in rubric red for the season, the fast and the tone. The
// red line opens the fast's or feast's own page, where how it is kept is written out.
export function TodayDay({
  today,
  calendar,
  saints,
  tone,
  fasting,
  westernSeason,
}: {
  today: Date;
  calendar: ChurchCalendar;
  saints?: string[];
  tone?: number;
  fasting?: DailyData["fasting"];
  /** For Western Rite users: the Western season ("Advent, first week"), said first. */
  westernSeason?: string;
}) {
  const now = useNow();
  const [role] = useResponderMode();
  const [failed, setFailed] = useState(false);
  const icon = dayIcon(today, calendar);
  const named = todayHeading(today, calendar);
  const firstSaint = saints?.find(Boolean);
  const heading = named.heading || firstSaint || format(today, "EEEE, MMMM d");
  const headingIsDate = !named.heading && !firstSaint;

  const facts = [westernSeason ?? "", named.time, fasting ? fastBadge(fasting).label : "", tone ? `Tone ${tone}` : ""]
    .filter(Boolean)
    .map(sentence)
    .join(" ");
  const page = pageForDay(today, calendar);
  const upcoming = currentSeason(today, calendar) ? null : nextSeason(today, calendar);
  const coming = upcoming && upcoming.daysUntil <= COMING_DAYS && GUIDE_FASTS.includes(upcoming.season.id) ? upcoming.season : null;

  return (
    <section aria-label="Today's feast or season" className={css.day}>
      {failed ? null : (
        <figure className={css.plate}>
          <img
            src={icon.imageUrl}
            alt={icon.alt}
            width={icon.width}
            height={icon.height}
            decoding="async"
            // Usually the largest thing on the first screen, so the browser fetches it before other images.
            fetchPriority="high"
            style={{ "--icon-ratio": (icon.height / icon.width).toFixed(4) } as CSSProperties}
            onError={() => setFailed(true)}
            className={css.icon}
          />
          <figcaption className={css.caption}>
            <a href={icon.sourceUrl} target="_blank" rel="noopener noreferrer" className={css.credit}>
              <span className="sr-only">Icon: </span>
              {icon.credit}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </figcaption>
        </figure>
      )}
      <div className={css.dateRow}>
        {/* The hour of prayer follows on wider screens. Service roles read the clock in 24-hour time. */}
        <p className={css.date}>
          {headingIsDate ? clockTime(now, role) : clockDate(now, role, today)}
          <span className={css.hour}> · {prayerHourName(now)}</span>
        </p>
        <ShareDayButton
          card={{
            context: format(today, "EEEE, MMMM d"),
            text: !named.heading && firstSaint ? `Today we remember ${firstSaint}` : heading,
            imageUrl: icon.imageUrl,
          }}
        />
      </div>
      <h2 className={css.title}>{heading}</h2>
      {facts ? (
        <p className={css.facts}>
          {page ? (
            <Link to={page} className={css.factsLink}>
              {facts}
            </Link>
          ) : (
            facts
          )}
        </p>
      ) : null}
      {coming ? (
        <p className={css.facts}>
          <Link to={`/fasts/${coming.id}`} className={css.factsLink}>
            {coming.name} begins {format(coming.start, "MMMM d")}.
          </Link>
        </p>
      ) : null}
    </section>
  );
}
