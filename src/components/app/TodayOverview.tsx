import { useEffect, useState } from "react";
import { Link } from "react-router";
import { format } from "date-fns";
import { useDailyCalendar } from "@/hooks/useDailyCalendar";
import { useDelayed } from "@/hooks/useDelayed";
import { ChevronDown, ExternalLink } from "@/components/icons";
import type { AppSection } from "@/components/app/AppShell";
import { BackupReminderCard } from "@/components/app/BackupReminderCard";
import { ChurchYearLookBack } from "@/components/app/ChurchYearLookBack";
import { DailyContentStatus } from "@/components/app/DailyContentStatus";
import { FathersSayingCard } from "@/components/app/FathersSayingCard";
import { FeastGreetingCard } from "@/components/app/FeastGreetingCard";
import { FirstVisitOffer, shouldOfferFirstVisit } from "@/components/app/FirstVisitOffer";
import { GroundResetDialog } from "@/components/app/GroundMeNow";
import { INQUIRER_DISMISSED_KEY, InquirerOffer } from "@/components/app/InquirerOffer";
import { LearnReviewCard } from "@/components/app/LearnReviewCard";
import { MemorialsCard } from "@/components/app/MemorialsCard";
import { NameDayCard } from "@/components/app/NameDay";
import { PatronCard } from "@/components/app/PatronCard";
import { PrayNowCard } from "@/components/app/PrayNowCard";
import { ReminderOffer } from "@/components/app/ReminderOffer";
import { RuleOfVigilanceCard } from "@/components/app/RuleOfVigilanceCard";
import { rollFastReminders } from "@/components/app/SeasonActions";
import { SetupRuleCard, isRuleSetUp } from "@/components/app/SetupRuleCard";
import { ShareCardButton } from "@/components/app/ShareCardButton";
import { TextSkeleton } from "@/components/app/TextSkeleton";
import { TodayDay } from "@/components/app/TodayDay";
import { TodayLamps } from "@/components/app/TodayLamps";
import { TodayMoments } from "@/components/app/TodayMoments";
import { TraditionPrompt } from "@/components/app/TraditionPicker";
import { WesternAdventCard } from "@/components/app/WesternAdventCard";
import { nameDaySaints } from "@/content/nameDaySaints";
import { recommendedTime } from "@/content/dailyPrayerSteps";
import { classes } from "@/lib/classes";
import { todayHeading } from "@/lib/dayIcon";
import { getStoredItem } from "@/lib/deviceStorage";
import { churchDate, orthodoxPascha, westernPascha } from "@/lib/fastingSeasons";
import { useMediaFast } from "@/lib/mediaFast";
import { ocaDayKeyOf, ocaDayPath } from "@/lib/ocaSaints";
import { buildOcaDailyUrl, type SaintLife } from "@/lib/orthocal";
import { useNow } from "@/lib/prayerHours";
import { getStoredRuleOfVigilance } from "@/lib/ruleOfVigilance";
import { getTradition, isEasternCatholic, traditionChosen, westernSeasonLine } from "@/lib/tradition";
import { verseOfDay } from "@/lib/verseOfDay";
import { isWarriorSaint } from "@/lib/warriorSaints";
import { saveWidgetSnapshot } from "@/lib/widgetSnapshot";
import css from "./TodayOverview.module.css";

type DaySaint = { name: string; life?: SaintLife };

/**
 * The day's saints, each named once: the calendar's first three with their lives, then any other life for the day. The
 * calendar also lists the feast itself ("Forefeast of the Nativity"), which already heads the page, so it is left out.
 */
function saintsWithLives(names: string[], lives: SaintLife[], heading: string): DaySaint[] {
  const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const byName = new Map(lives.map((life) => [key(life.title), life]));
  const listed = names.filter((name) => !heading || key(name) !== key(heading)).slice(0, 3).map((name) => ({ name, life: byName.get(key(name)) }));
  const shown = new Set(listed.map((saint) => key(saint.name)));
  return [...listed, ...lives.filter((life) => !shown.has(key(life.title))).map((life) => ({ name: life.title, life }))];
}

function SaintName({ name }: { name: string }) {
  return (
    <span>
      {name}
      {isWarriorSaint(name) ? <span className={css.patron}>Patron of those who serve</span> : null}
    </span>
  );
}

export function TodayOverview({ onNavigate }: {
  onNavigate?: (to: { section: AppSection; tab?: string; read?: string }) => void;
}) {
  const { today, settings, query: q, retry } = useDailyCalendar();
  // From the hour of the night prayers (prayerHours.ts, Compline near 21:00) Today leads with them and with Sleep, and
  // offers nothing else, so the phone's last task of the day is to end it.
  const now = useNow();
  const night = recommendedTime(now) === "night";
  // During a media fast Today leaves out its invitations and keeps only the prayers and the day.
  const mediaFast = useMediaFast();
  // Placeholders only for a slow first load: cached days render at once, and a quick fetch shows nothing in between.
  const showSkeleton = useDelayed(q.isLoading);
  const tradition = getTradition(settings);
  const western = tradition === "western-rite";
  // Melkite and Ruthenian parishes keep Pascha with Rome, but the daily readings come from the Orthodox Paschal cycle.
  // In a year when the two Paschas differ, say so and leave out the tone, which would be the Orthodox one.
  const parishPascha = westernPascha(today.getFullYear());
  const cycleDiffers =
    isEasternCatholic(tradition) &&
    settings.calendarMode === "western" &&
    parishPascha.getTime() !== orthodoxPascha(today.getFullYear()).getTime();
  // "How do you pray?" shows only while no tradition is chosen. Answering stores the choice; this re-renders Today.
  const [, setAnswered] = useState(false);
  const askTradition = !traditionChosen(settings);
  const sourceUrl = settings.jurisdiction === "goarch"
    ? `https://www.goarch.org/chapel?date=${encodeURIComponent(format(today, "M/d/yyyy"))}`
    : q.data?.sources.ocaDailyUrl ?? buildOcaDailyUrl(today);

  // Keep the Android home-screen widget current: two weeks of days, with today's fast once it has loaded.
  const fastToday = q.data ? [q.data.fasting.description, q.data.fasting.exception].filter(Boolean).join(", ") : undefined;
  useEffect(() => {
    void saveWidgetSnapshot(today, settings.calendarMode, fastToday);
  }, [today, settings.calendarMode, fastToday]);

  // The "Ground Me Now" app shortcut links to /today#ground, so open the four steps straight away when that is the target.
  // Otherwise the four steps, and the prayers for anger, fear and the rest, are in Help now in the header.
  const [groundOpen, setGroundOpen] = useState(() => typeof window !== "undefined" && window.location.hash === "#ground");

  // The Android app's fast reminders are set for a year at a time, so opening Today moves them on.
  useEffect(() => {
    rollFastReminders(today, settings.calendarMode);
  }, [today, settings.calendarMode]);

  // With no signal and nothing saved for today, the bundled name-day list still knows some of the day's saints.
  // Melkite and Byzantine Catholic users get only the saints before 1054, whom their calendars share (St. Seraphim,
  // St. Xenia and later saints are not on them).
  const church = churchDate(today, settings.calendarMode);
  const easternCatholic = isEasternCatholic(tradition);
  const bundledSaints = nameDaySaints
    .filter((saint) => !(easternCatholic && saint.orthodoxOnly))
    .filter((saint) => saint.month === church.getMonth() + 1 && saint.day === church.getDate())
    .map((saint) => saint.name);

  // When the calendar failed and nothing is saved, the status notice above says so once; the buttons would only lead
  // to the same failure.
  const calendarFailed = q.isError && !q.data;
  // Lectio Divina is a Latin method, offered on Today only to Western Rite and Eastern Catholic users. Others are sent
  // to the readings to read the Gospel slowly.
  const offerLectio = settings.westernRite || isEasternCatholic(tradition);
  const verse = verseOfDay(q.data);
  const passages = q.data
    ? [q.data.readings.epistle, q.data.readings.gospel]
        .map((reading) => reading?.display ?? reading?.short_display ?? reading?.description)
        .filter((name): name is string => Boolean(name))
    : [];
  const saints = q.data ? saintsWithLives(q.data.saints, q.data.lives ?? [], todayHeading(today, settings.calendarMode).heading) : [];

  return (
    <div className={css.page}>
      {/* The page's name for screen readers and the outline. The sections below are its h2s. */}
      <h1 className="sr-only">Today</h1>

      {/* The day and the prayer for the hour: one icon, one red line, one filled button. */}
      <div className={css.lead}>
        <TodayDay
          today={today}
          calendar={settings.calendarMode}
          saints={q.data?.saints}
          tone={western || cycleDiffers ? undefined : q.data?.tone?.value}
          fasting={q.data?.fasting}
          westernSeason={western ? westernSeasonLine(today, settings.calendarMode) : undefined}
        />
        <PrayNowCard />
      </div>

      <div className={css.rest}>
        <section aria-labelledby="today-readings" className={css.section}>
          <h2 id="today-readings" className={css.title}>Readings</h2>
          {western ? <p className={css.note}>The Byzantine readings for today. Your parish reads the Western propers at Mass.</p> : null}
          {cycleDiffers ? (
            <p className={css.note}>
              These readings follow the Orthodox Paschal cycle. This year your parish keeps Pascha on{" "}
              {format(parishPascha, "MMMM d")}, so Sunday readings and fasting days may differ. Your eparchy&rsquo;s
              calendar has the readings for your parish.
            </p>
          ) : null}
          <DailyContentStatus date={today} data={q.data} failed={q.isError} refreshing={q.isFetching} onRetry={retry} />
          {q.isLoading ? (
            showSkeleton ? <TextSkeleton heading lines={3} className={css.skeleton} /> : null
          ) : (
            <>
              {passages.length ? (
                <ul className={css.rows}>
                  {passages.map((name) => (
                    <li key={name}>
                      <Link to="/read?read=daily" className={css.row}>{name}</Link>
                    </li>
                  ))}
                </ul>
              ) : calendarFailed ? null : (
                <Link to="/read?read=daily" className={css.row}>Open the readings</Link>
              )}
              {/* One verse of today's Gospel, word for word from the saved day, set as the prayers are. */}
              {verse ? (
                <figure className={css.verse}>
                  <blockquote className={classes("scripture-text", "drop-cap", css.verseText)}>{verse.text}</blockquote>
                  <figcaption className={css.verseFoot}>
                    <span className={css.reference}>{verse.reference}</span>
                    <ShareCardButton
                      variant="ghost"
                      card={{ context: verse.source === "Gospel" ? "Today's Gospel" : "Today's Epistle", text: verse.text, attribution: verse.reference }}
                      fileName="verse-of-the-day.png"
                      label="Share this verse"
                    />
                  </figcaption>
                </figure>
              ) : null}
              {offerLectio && !calendarFailed ? <Link to="/pray?tab=lectio" className={css.quiet}>Pray with this Gospel</Link> : null}
            </>
          )}
        </section>

        <section aria-labelledby="today-saints" className={css.section}>
          <h2 id="today-saints" className={css.title}>Saints of the day</h2>
          {q.isLoading ? (
            showSkeleton ? <TextSkeleton lines={4} className={css.skeleton} /> : null
          ) : q.data ? (
            <>
              {/* A saint whose life is saved on this phone opens in place, so it reads with no signal. */}
              <ul className={css.rows}>
                {saints.map(({ name, life }) => (
                  <li key={name}>
                    {life ? (
                      <details className={css.life}>
                        <summary className={classes(css.row, css.lifeSummary)}>
                          <SaintName name={name} />
                          <ChevronDown aria-hidden className={css.chevron} />
                        </summary>
                        <div className={classes("scripture-text", css.lifeBody)}>
                          {life.paragraphs.map((paragraph, index) => (
                            <p key={index}>{paragraph}</p>
                          ))}
                          <p className={css.note}>From orthocal.info.</p>
                        </div>
                      </details>
                    ) : (
                      <span className={css.row}><SaintName name={name} /></span>
                    )}
                  </li>
                ))}
              </ul>
              {easternCatholic ? (
                <p className={css.note}>From the Orthodox calendar (OCA). Your eparchy&rsquo;s calendar may list different saints.</p>
              ) : null}
            </>
          ) : bundledSaints.length ? (
            <>
              <ul className={css.rows}>
                {bundledSaints.map((saint) => (
                  <li key={saint} className={css.row}>{saint}</li>
                ))}
              </ul>
              <p className={css.note}>Saved on this device. The full list loads with a signal.</p>
            </>
          ) : (
            <p className={css.note}>Today&rsquo;s saints did not load. They need a signal.</p>
          )}
          <p className={css.quietRow}>
            <Link to={ocaDayPath(ocaDayKeyOf(church))} className={css.quiet}>Lives and hymns</Link>
            <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className={css.quiet}>
              Full calendar <ExternalLink aria-hidden />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </section>

        {/* What belongs to this day or this person only. Each shows itself when it has something to say, and on most
            days none does. */}
        <div className={css.yours}>
          <ChurchYearLookBack today={today} calendar={settings.calendarMode} />
          <TodayMoments
            moments={[
              { id: "feast", label: "Feast greeting", node: <FeastGreetingCard today={today} calendar={settings.calendarMode} /> },
              { id: "nameday", label: "Name day", node: <NameDayCard today={today} /> },
              { id: "memorials", label: "Memorial days", node: <MemorialsCard today={today} /> },
            ]}
          />
          {western ? <WesternAdventCard today={today} /> : null}
          <PatronCard hideWhenEmpty />
          <TodayLamps />
          {/* Only a rule the person built in setup, so Today never names a plan they have not chosen. */}
          {isRuleSetUp() && getStoredRuleOfVigilance() ? (
            <section aria-labelledby="your-rule" className={css.section}>
              <h2 id="your-rule" className={css.title}>Rule of prayer</h2>
              <RuleOfVigilanceCard onNavigate={onNavigate} compact />
            </section>
          ) : null}
          <LearnReviewCard />
          <BackupReminderCard />
        </div>

        <div className={css.section}>
          <FathersSayingCard today={today} />
        </div>

        {/* One invitation at a time, last on the page: setup, then the church question, then the road into the Church
            (inquirers would otherwise have to find it under Learn), then reminders. The road into the Church waits until
            the person has said how they pray, and is never offered to Eastern Catholics. At night there is none. From
            Saturday noon to Sunday noon, once, someone still looking for a parish is offered what a first visit is like.
            During a media fast there is none. */}
        {!isRuleSetUp() ? <SetupRuleCard /> : askTradition ? <TraditionPrompt onAnswered={() => setAnswered(true)} /> : null}
        {!isRuleSetUp() || askTradition || night || mediaFast
          ? null
          : easternCatholic
            ? <ReminderOffer />
            : shouldOfferFirstVisit(now)
              ? <FirstVisitOffer now={now} />
              : !getStoredItem<boolean>(INQUIRER_DISMISSED_KEY) ? <InquirerOffer /> : <ReminderOffer />}
      </div>

      <GroundResetDialog open={groundOpen} onOpenChange={setGroundOpen} />
    </div>
  );
}
