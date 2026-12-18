import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { Link } from "react-router";
import { ChevronDown, ExternalLink } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import {
  addDays,
  currentSeason,
  journeyDay,
  nextSeason,
  FEAST_AFTER_FAST,
  recentlyEndedFast,
  upcomingFasts,
  type ChurchCalendar,
  type JourneyDay,
  type SeasonInstance,
  seasonFastingNote,
} from "@/lib/fastingSeasons";
import { getTradition, isEasternCatholic } from "@/lib/tradition";
import { useSettings } from "@/hooks/useSettings";
import { createAllDayEventsIcs, downloadTextFile } from "@/lib/ics";
import { isNativeReminderUnavailable, scheduleSeasonReminders } from "@/lib/systemPrayerReminders";
import { classes } from "@/lib/classes";
import { startsOpenOnWideScreen } from "@/lib/wideScreen";
import { toast } from "sonner";
import { InviteToPray } from "@/components/app/InviteToPray";
import { isMediaFastOn } from "@/lib/mediaFast";
import css from "./SeasonJourneyCard.module.css";
import { todayHeading } from "@/lib/dayIcon";

// "the Nativity Fast", but "Great Lent" and "Holy Week". The same as fastWithArticle in churchGuide.ts, kept here so
// Today does not load the guide's saint and feast lists.
function fastWithArticle(id: SeasonInstance["id"], name: string, capital = false) {
  if (id === "great-lent" || id === "holy-week" || id === "paschal") return name;
  return `${capital ? "The" : "the"} ${name}`;
}

/** True once native fast reminders are on, so they can be rolled forward each time the app opens. */
const FAST_REMINDERS_KEY = "fasting-journeys:native-reminders";

function fastReminders(today: Date, calendar: ChurchCalendar) {
  return upcomingFasts(today, calendar).map((season) => {
    const at = addDays(season.start, -1);
    at.setHours(19, 0, 0, 0);
    return { season, title: `${season.name} begins tomorrow`, body: season.summary, at };
  });
}

// Invite others into the season: a link that opens the season's own page on a friend's phone.
export function ShareSeasonButton({ season }: { season: SeasonInstance }) {
  const name = fastWithArticle(season.id, season.name);
  return (
    <InviteToPray
      invitation={{
        title: fastWithArticle(season.id, season.name, true),
        text: `Keep ${name} with me. Each day has a short prayer and practice, free and with no account.`,
        path: `/fasts/${season.id}`,
      }}
    />
  );
}

// Android app: notifications the evening before each fast. Website: a calendar file with the fasts.
export function FastRemindersButton({ today, calendar }: { today: Date; calendar: ChurchCalendar }) {
  const [nativeOn, setNativeOn] = useState(() => getStoredItem<boolean>(FAST_REMINDERS_KEY) === true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // During a media fast only the rule's reminders come.
    if (nativeOn && !isMediaFastOn()) void scheduleSeasonReminders(fastReminders(today, calendar));
  }, [nativeOn, today, calendar]);

  async function enable() {
    setBusy(true);
    try {
      const reminders = fastReminders(today, calendar);
      const result = await scheduleSeasonReminders(reminders);
      if (result.ok) {
        setStoredItem(FAST_REMINDERS_KEY, true);
        setNativeOn(true);
        toast.success(`You'll be reminded the evening before each fast (${reminders.length} in the next year).`);
        return;
      }
      if (isNativeReminderUnavailable(result)) {
        const ics = createAllDayEventsIcs(
          reminders.map(({ season }) => ({
            uid: season.key,
            title: season.name,
            description: `${season.summary} ${season.fastingNote}`,
            date: season.start,
          })),
        );
        downloadTextFile("orthodox-fasts.ics", ics, "text/calendar");
        toast.success("Calendar file downloaded. Open it to add the fasts, with an alert the evening before each.");
        return;
      }
      toast.error(
        "reason" in result && result.reason === "permission-denied"
          ? "Notifications are off for Nepsis Shield. Turn them on in the phone's settings."
          : "Couldn't set fast reminders.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (nativeOn) {
    return (
      <p className={css.remindersOn}>
        Fast reminders are on
      </p>
    );
  }
  return (
    <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => void enable()}>
      Remind me when fasts begin
    </Button>
  );
}
// Others keep the fast too. There is no count and no button that records anyone: fasting is kept in secret (Mt 6:16-18).
function KeepingTogether({ season }: { season: SeasonInstance }) {
  if (season.id === "paschal") return null;
  return <p className={css.together}>Many are keeping this fast with you. Pray for them, as they pray for you.</p>;
}

// For the first days after a fast: the feast it led to, and the journey kept, without a score. The feast's own greeting
// ("Christ is born!") is on the feast-greeting card, so it is not repeated here.
function FastEnding({ season }: { season: SeasonInstance }) {
  return (
    <Card className={classes(css.card, css.cardRoomy)} aria-labelledby="season-ending-title">
      <h3 id="season-ending-title" className={css.title}>
        {FEAST_AFTER_FAST[season.id] ?? season.name}
      </h3>
      <p className={css.meta}>{season.id === "holy-week" ? season.name : `The ${season.name}`} is complete.</p>
      <p className={css.endNote}>
        The feast is for everyone, whatever the fast was.
      </p>
    </Card>
  );
}

/** Show the next season on Today once it is this close. */
const UPCOMING_WINDOW_DAYS = 30;

function DayBody({ day }: { day: JourneyDay }) {
  return (
    <div className={css.dayBody}>
      <p className={css.text}>{day.theme}</p>
      {day.prayer ? (
        <figure className={css.prayer}>
          <blockquote className={classes("scripture-text", css.prayerText)}>{day.prayer.text}</blockquote>
          <figcaption className={classes(css.accentLabel, css.prayerSource)}>{day.prayer.source}</figcaption>
        </figure>
      ) : null}
      <div>
        <p className={css.accentLabel}>Today's practice</p>
        <p className={css.practice}>{day.practice}</p>
      </div>
      {day.link?.href.startsWith("/") ? (
        <Link to={day.link.href} className={classes(css.link, css.dayLink)}>
          {day.link.label}
        </Link>
      ) : day.link ? (
        <a
          href={day.link.href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes(css.link, css.dayLink)}
        >
          {day.link.label} <ExternalLink />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ) : null}
    </div>
  );
}

function JourneyList({
  season,
  calendar,
  todayIndex,
}: {
  season: SeasonInstance;
  calendar: ChurchCalendar;
  todayIndex: number;
}) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ol className={css.list}>
      {Array.from({ length: season.length }, (_, index) => {
        const day = journeyDay(season, index, calendar);
        const isToday = index === todayIndex;
        const expanded = open === index;
        return (
          <li key={index} aria-current={isToday ? "date" : undefined}>
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setOpen(expanded ? null : index)}
              className={classes(css.listDay, isToday && css.listDayToday)}
            >
              <span className={css.listDate}>{format(addDays(season.start, index), "EEE d MMM")}</span>
              <span className={css.listTitle}>{day.title}</span>
              <ChevronDown className={classes(css.chevron, css.listChevron, expanded && css.chevronOpen)} />
            </button>
            {expanded ? (
              <div className={css.listBody}>
                <DayBody day={day} />
              </div>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

// The current fasting season's day, or the next season when it is close. There is no per-day mark of a fast kept:
// fasting is between the person and God (Mt 6:16-18), so the card only asks prayer for the others keeping it.
export function SeasonJourneyCard({ today, calendar }: { today: Date; calendar: ChurchCalendar }) {
  const [showAll, setShowAll] = useState(false);
  const [bodyOpen, setBodyOpen] = useState(startsOpenOnWideScreen);
  const active = useMemo(() => currentSeason(today, calendar), [today, calendar]);
  const upcoming = useMemo(() => (active ? null : nextSeason(today, calendar)), [active, today, calendar]);
  const ended = useMemo(() => (active ? null : recentlyEndedFast(today, calendar)), [active, today, calendar]);

  const easternCatholic = isEasternCatholic(getTradition(useSettings().settings));

  if (active) {
    const { season, index } = active;
    const day = journeyDay(season, index, calendar);
    const title = todayHeading(today, calendar).source === "feast" ? day.title : "Verse and practice";

    return (
      <section className={css.section} aria-labelledby="season-journey-title">
        {/* The banner above takes the journey's named day ("Sunday of the Forefathers") or the season as Today's heading,
            so the card does not repeat it. When the banner names another feast, the card keeps the day's title. */}
        {/* On a phone the day's verse and practice start folded, and the heading itself is the button that opens them,
            so the name is said once. */}
        <h3 id="season-journey-title" className={css.title}>
          {bodyOpen ? (
            title
          ) : (
            <button
              type="button"
              aria-expanded={false}
              aria-controls="season-day-body"
              onClick={() => setBodyOpen(true)}
              className={classes(css.link, css.toggle, css.titleToggle)}
            >
              {title} <ChevronDown className={css.chevron} />
            </button>
          )}
        </h3>
        {bodyOpen ? (
          <div id="season-day-body" className={css.body}>
            <DayBody day={day} />
          </div>
        ) : null}


        <p className={css.fastingNote}>
          {seasonFastingNote(season, easternCatholic)}
        </p>

        <KeepingTogether season={season} />
        {/* The whole season lives on its own page: every day, its prayers, the feast at the end. */}
        <Link to={`/fasts/${season.id}`} className={classes(css.link, css.tapLink, css.seasonLink)}>
          Keep {fastWithArticle(season.id, season.name)} day by day
        </Link>
      </section>
    );
  }

  if (ended) {
    return <FastEnding season={ended.season} />;
  }

  if (upcoming && upcoming.daysUntil <= UPCOMING_WINDOW_DAYS) {
    const { season, daysUntil } = upcoming;
    const firstDay = journeyDay(season, 0, calendar);
    return (
      <Card className={css.card} aria-labelledby="season-journey-title">
        <h3 id="season-journey-title" className={classes(css.title, css.titleStrong)}>
          {season.name} begins {format(season.start, "EEEE, MMMM d")}
        </h3>
        <p className={css.meta}>Coming up, {daysUntil === 1 ? "tomorrow" : `in ${daysUntil} days`}</p>
        <p className={css.summary}>{season.summary}</p>
        <div className={css.upcomingRow}>
          <button
            type="button"
            aria-expanded={showAll}
            onClick={() => setShowAll((open) => !open)}
            className={classes(css.link, css.toggle)}
          >
            Preview the days <ChevronDown className={classes(css.chevron, showAll && css.chevronOpen)} />
          </button>
          <div className={css.upcomingActions}>
            <ShareSeasonButton season={season} />
            <FastRemindersButton today={today} calendar={calendar} />
          </div>
        </div>
        {showAll ? (
          <div className={css.preview}>
            <div>
              <h4 className={css.firstDayTitle}>{firstDay.title}</h4>
              <p className={css.meta}>Day 1</p>
              <div className={css.firstDayBody}>
                <DayBody day={firstDay} />
              </div>
            </div>
            <JourneyList season={season} calendar={calendar} todayIndex={-1} />
          </div>
        ) : null}
      </Card>
    );
  }

  return null;
}
