import { useEffect, useState } from "react";
import { useDailyCalendar } from "@/hooks/useDailyCalendar";
import { DailyContentStatus } from "@/components/app/DailyContentStatus";
import { format } from "date-fns";
import { ChevronDown, ExternalLink } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { TextSkeleton } from "@/components/app/TextSkeleton";
import { useDelayed } from "@/hooks/useDelayed";
import type { AppSection } from "@/components/app/AppShell";
import { RuleOfVigilanceCard } from "@/components/app/RuleOfVigilanceCard";
import { SeasonJourneyCard } from "@/components/app/SeasonJourneyCard";
import { SetupRuleCard, isRuleSetUp } from "@/components/app/SetupRuleCard";
import { TodayLamps } from "@/components/app/TodayLamps";
import { ReminderOffer } from "@/components/app/ReminderOffer";
import { INQUIRER_DISMISSED_KEY, InquirerOffer } from "@/components/app/InquirerOffer";
import { FirstVisitOffer, shouldOfferFirstVisit } from "@/components/app/FirstVisitOffer";
import { recommendedTime } from "@/content/dailyPrayerSteps";
import { useNow } from "@/lib/prayerHours";
import { useMediaFast } from "@/lib/mediaFast";
import { getStoredItem } from "@/lib/deviceStorage";
import { getStoredRuleOfVigilance } from "@/lib/ruleOfVigilance";
import { ChurchYearLookBack } from "@/components/app/ChurchYearLookBack";
import { BackupReminderCard } from "@/components/app/BackupReminderCard";
import { MemorialsCard } from "@/components/app/MemorialsCard";
import { NameDayCard } from "@/components/app/NameDay";
import { FeastGreetingCard } from "@/components/app/FeastGreetingCard";
import { GroundResetDialog } from "@/components/app/GroundMeNow";
import { TodayMoments } from "@/components/app/TodayMoments";
import { FathersSayingCard } from "@/components/app/FathersSayingCard";
import { TodayFeatured, featuredShowsSeason } from "@/components/app/PrayNowCard";
import { TodayQuickRow } from "@/components/app/TodayQuickRow";
import { VerseOfDayCard } from "@/components/app/VerseOfDayCard";
import { PatronCard } from "@/components/app/PatronCard";
import { DayTimeline } from "@/components/app/DayTimeline";
import { DayIconBanner, fastBadge } from "@/components/app/DayIconBanner";
import { LearnReviewCard } from "@/components/app/LearnReviewCard";
import { WesternAdventCard } from "@/components/app/WesternAdventCard";
import { ShieldTriggers } from "@/components/app/ShieldTriggers";
import { TraditionPrompt } from "@/components/app/TraditionPicker";
import { fastingAdvice, getTradition, isEasternCatholic, traditionChosen, westernSeasonLine } from "@/lib/tradition";
import { churchDate, orthodoxPascha, westernPascha } from "@/lib/fastingSeasons";
import { ocaDayKeyOf, ocaDayPath } from "@/lib/ocaSaints";
import { nameDaySaints } from "@/content/nameDaySaints";
import { buildOcaDailyUrl, readingText } from "@/lib/orthocal";
import { isWarriorSaint } from "@/lib/warriorSaints";
import { saveWidgetSnapshot } from "@/lib/widgetSnapshot";
import { classes } from "@/lib/classes";
import css from "./TodayOverview.module.css";

export function TodayOverview({ onNavigate, onOpenRoute }: {
  onNavigate?: (to: { section: AppSection; tab?: string; read?: string }) => void;
  onOpenRoute?: (path: string) => void;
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
  // Otherwise the four steps are reached from "More" (the Help panel), so Today has no second row for them.
  const [groundOpen, setGroundOpen] = useState(() => typeof window !== "undefined" && window.location.hash === "#ground");

  // With no signal and nothing saved for today, the bundled name-day list still knows some of the day's saints.
  // Melkite and Byzantine Catholic users get only the saints before 1054, whom their calendars share (St. Seraphim,
  // St. Xenia and later saints are not on them).
  const church = churchDate(today, settings.calendarMode);
  const easternCatholic = isEasternCatholic(tradition);
  const bundledSaints = nameDaySaints
    .filter((saint) => !(easternCatholic && saint.orthodoxOnly))
    .filter((saint) => saint.month === church.getMonth() + 1 && saint.day === church.getDate())
    .map((saint) => saint.name);

  const gospel = q.data ? readingText(q.data.readings.gospel, 220) : "";
  // When the calendar failed and nothing is saved, the status notice above says so once; the buttons would only lead
  // to the same failure.
  const calendarFailed = q.isError && !q.data;
  // Lectio Divina is a Latin method, offered on Today only to Western Rite and Eastern Catholic users. Others are sent
  // to the readings to read the Gospel slowly.
  const offerLectio = settings.westernRite || isEasternCatholic(tradition);
  // The rule in plain words ("Fish, wine and oil allowed"), the same as under the day's feast at the top.
  const fastRule = q.data ? (q.data.fasting.exception ? fastBadge(q.data.fasting).label : q.data.fasting.description) : "";
  return (
    <div className={css.page}>
      {/* The page's name for screen readers and the outline. The cards below are its h2s. */}
      <h1 className="sr-only">Today</h1>
      <div className={css.columns}>
        <div className={css.lead}>
          {/* The prayer for the hour leads, as the first of the featured cards in the gold frame. At night it is the night
              prayers, with Sleep. The day's feast or season follows, smaller, and leaves out a fast the cards already name. */}
          <div className={css.featured}>
            <TodayFeatured today={today} calendar={settings.calendarMode} data={q.data} />
            <DayIconBanner
              compact
              seasonShown={featuredShowsSeason(today, settings.calendarMode)}
              headingLevel="h2"
              today={today}
              calendar={settings.calendarMode}
              saints={q.data?.saints}
              tone={western || cycleDiffers ? undefined : q.data?.tone?.value}
              fasting={q.data?.fasting}
              westernSeason={western ? westernSeasonLine(today, settings.calendarMode) : undefined}
            />
          </div>
          <TodayQuickRow />
          {/* A verse of today's Gospel from the saved day, then the patron saint once one is chosen. Both are left out
              when there is nothing to show. */}
          <VerseOfDayCard data={q.data} />
          <PatronCard hideWhenEmpty />
          <FathersSayingCard today={today} />
          {/* Before setup, the setup card (whose first screen asks how they pray). After it, the church question alone,
              for anyone who skipped it there. */}
          {!isRuleSetUp() ? <SetupRuleCard /> : askTradition ? <TraditionPrompt onAnswered={() => setAnswered(true)} /> : null}
          {/* One invitation at a time: setup, then the church question, then the road into the Church (inquirers would
              otherwise have to find it under Learn), then reminders. The road into the Church waits until the person
              has said how they pray, and is never offered to Eastern Catholics. At night there is none. From Saturday
              noon to Sunday noon, once, someone still looking for a parish is offered what a first visit is like. During a
              media fast there is none. */}
          {!isRuleSetUp() || askTradition || night || mediaFast
            ? null
            : isEasternCatholic(tradition)
              ? <ReminderOffer />
              : shouldOfferFirstVisit(now)
                ? <FirstVisitOffer now={now} />
                : !getStoredItem<boolean>(INQUIRER_DISMISSED_KEY) ? <InquirerOffer /> : <ReminderOffer />}
        </div>

        {/* What to do in a hard moment, after the day's first block. On a wide screen it sits in the right column, last. */}
        <section aria-labelledby="when-hard" className={css.hard}>
          <h2 id="when-hard" className={css.sectionTitle}>When it&rsquo;s hard</h2>
          <div id="ground" className={css.triggers}>
            <ShieldTriggers />
          </div>
          <GroundResetDialog open={groundOpen} onOpenChange={setGroundOpen} />
        </section>
        {/* The rule comes right after the first block, so what setup made is near the top. On a wide screen it sits
            under "The Church today" in the right column, so the two columns end near each other. */}
        <section aria-labelledby="your-rule" className={css.rule}>
          <h2 id="your-rule" className={css.bandTitle}>Rule of prayer</h2>
          <div className={css.ruleGrid}>
            <div className={css.ruleColumn}>
              {/* The rest of the day's order. The hour offered in the card at the top is not listed again; a Western
                  office is a different prayer, so it stays. */}
              <DayTimeline skip={western ? undefined : recommendedTime(now)} />
              <TodayLamps />
              {/* Only a rule the person built in setup. Until then the SetupRuleCard above stands in, so Today never names a
                  plan they haven't chosen. */}
              {isRuleSetUp() && getStoredRuleOfVigilance() ? <RuleOfVigilanceCard onNavigate={onNavigate} compact /> : null}
              <LearnReviewCard />
            </div>
            <div className={css.ruleColumn}>
              <BackupReminderCard />
            </div>
          </div>
        </section>

        <section aria-labelledby="church-today" className={css.rest}>
          <h2 id="church-today" className={css.bandTitle}>The Church today</h2>
          <ChurchYearLookBack today={today} calendar={settings.calendarMode} />
          <TodayMoments
            moments={[
              { id: "feast", label: "Feast greeting", node: <FeastGreetingCard today={today} calendar={settings.calendarMode} /> },
              { id: "nameday", label: "Name day", node: <NameDayCard today={today} /> },
              { id: "season", label: "Fasting season", node: <SeasonJourneyCard today={today} calendar={settings.calendarMode} /> },
              { id: "memorials", label: "Memorial days", node: <MemorialsCard today={today} /> },
            ]}
          />

          {western ? (
            <div className={css.western}>
              <WesternAdventCard today={today} />
            </div>
          ) : null}

          <section aria-labelledby="today-readings" className={css.section}>
            <h3 id="today-readings" className={css.sectionTitle}>Today&rsquo;s readings</h3>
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
            ) : q.data ? (
              <>
                <p className={css.passages}>
                  {[q.data.readings.epistle, q.data.readings.gospel]
                    .filter(Boolean)
                    .map((reading) => reading?.display ?? reading?.short_display ?? reading?.description)
                    .join(" and ")}
                </p>
                {gospel ? <p className={classes("scripture-text", css.gospel)}>{gospel}</p> : null}
              </>
            ) : null}
            {calendarFailed ? null : offerLectio ? (
              <>
                <Button variant="outline" className={css.sectionButton} onClick={() => onNavigate?.({ section: "read", read: "daily" })}>
                  Open readings
                </Button>
                <Button variant="ghost" className={css.sectionButton} onClick={() => onOpenRoute?.("/pray?tab=lectio")}>
                  Pray with this Gospel
                </Button>
              </>
            ) : (
              <Button variant="outline" className={css.sectionButton} onClick={() => onNavigate?.({ section: "read", read: "daily" })}>
                Read the Gospel slowly
              </Button>
            )}
          </section>

          <section id="saints-fast" aria-labelledby="saints-fast-title" className={classes(css.section, css.saintsFast)}>
            <h3 id="saints-fast-title" className={css.sectionTitle}>Saints and fast</h3>
            {q.isLoading ? (
              showSkeleton ? <TextSkeleton lines={4} className={css.skeleton} /> : null
            ) : q.data ? (
              <div className={css.saints}>
                <ul className={css.saintList}>
                  {q.data.saints.slice(0, 3).map((saint) => (
                    <li key={saint}>
                      {saint}
                      {isWarriorSaint(saint) ? (
                        <span className={css.patron}>
                          Patron of those who serve
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
                {isEasternCatholic(tradition) ? (
                  <p className={css.note}>From the Orthodox calendar (OCA). Your eparchy&rsquo;s calendar may list different saints.</p>
                ) : null}
                {(q.data.lives ?? []).length ? (
                  <div className={css.lives}>
                    <p className={css.livesLabel}>Lives of today&rsquo;s saints</p>
                    {q.data.lives.map((life) => (
                      <details key={life.title} className={css.life}>
                        <summary className={css.lifeSummary}>
                          {life.title}
                          <ChevronDown className={css.lifeChevron} />
                        </summary>
                        <div className={classes("scripture-text", css.lifeBody)}>
                          {life.paragraphs.map((paragraph, index) => (
                            <p key={index}>{paragraph}</p>
                          ))}
                        </div>
                      </details>
                    ))}
                    <p className={css.note}>From orthocal.info. Saved on this device for the next two weeks, so the lives read with no signal.</p>
                  </div>
                ) : null}
                {fastRule ? (
                  <p className={css.fast}>
                    <span>{fastRule}. {fastingAdvice(tradition)}</span>
                  </p>
                ) : null}
              </div>
            ) : bundledSaints.length ? (
              <div className={css.saints}>
                <ul className={css.saintList}>
                  {bundledSaints.map((saint) => (
                    <li key={saint}>{saint}</li>
                  ))}
                </ul>
                <p className={css.note}>Saved on this device. The full list loads with a signal.</p>
              </div>
            ) : (
              <p className={css.unavailable}>Today&rsquo;s saints did not load. They need a signal.</p>
            )}
            <div className={css.sourceActions}>
              <Button variant="outline" size="sm" onClick={() => onOpenRoute?.("/saints")}>All saints</Button>
              <Button variant="outline" size="sm" onClick={() => onOpenRoute?.(ocaDayPath(ocaDayKeyOf(church)))}>Lives and hymns</Button>
              <Button asChild variant="ghost" size="sm">
                <a href={sourceUrl} target="_blank" rel="noopener noreferrer"><span className="sr-only"> (opens in a new tab) </span>Full calendar <ExternalLink /></a>
              </Button>
            </div>
          </section>
        </section>
      </div>
    </div>
  );
}
