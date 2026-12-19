import { useContext, useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { format } from "date-fns";
import { ExternalLink } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/app/BrandMark";
import { InShell } from "@/components/app/PageContainer";
import { PageHead } from "@/components/app/PageHead";
import { GREAT_FEASTS } from "@/content/greatFeasts";
import {
  GUIDE_FASTS,
  GUIDE_SAINTS,
  fastWithArticle,
  guidePage,
  nextFeastDate,
  saintFeast,
  upcomingFast,
  type GuidePage,
} from "@/lib/churchGuide";
import { FEAST_AFTER_FAST, dateOnly, fixedDate, journeyDay, seasonFastingNote, type ChurchCalendar, type SeasonId, type SeasonInstance } from "@/lib/fastingSeasons";
import { SHARED_PRAYERS, type SharedPrayer } from "@/content/sharedPrayers";
import { fastBadge } from "@/components/app/DayIconBanner";
import { FastRemindersButton, ShareSeasonButton } from "@/components/app/SeasonJourneyCard";
import { MediaFast } from "@/components/app/MediaFast";
import { useDailyCalendar } from "@/hooks/useDailyCalendar";
import { ocaLivesUrl } from "@/content/myPatrons";
import { ocaSaintSearchUrl } from "@/lib/patronSaints";
import { OCA_LIFE_FOR_GUIDE_SAINT, ocaSaintPath } from "@/lib/ocaSaints";
import { LOOK_AROUND_STATE, ONBOARDING_KEY } from "@/lib/appEvents";
import { useSettings } from "@/hooks/useSettings";
import { getTradition, isEasternCatholic, traditionWord } from "@/lib/tradition";
import { getStoredItem } from "@/lib/deviceStorage";
import { BEEN_HERE_KEY } from "@/lib/recentPlaces";
import { SITE_ORIGIN } from "@/lib/routeMeta";
import NotFound from "@/pages/NotFound";
import { classes } from "@/lib/classes";
import { AddToMyPrayers } from "@/components/app/AddToMyPrayers";
import { ListenButton } from "@/components/app/ListenButton";
import { needTitle } from "@/lib/myPrayers";
import { SAINT_PAGE_FIT, SHARED_FITS, churchBookFit, placementKey } from "@/lib/prayerPlacement";
import { isRubricLine, prayedLines, rubricText, useBookPrayers } from "@/lib/churchBooks";
import { CHURCH_BOOKS } from "@/content/churchBooks/types";
import css from "./ChurchGuide.module.css";

const LONG = "EEEE, MMMM d, yyyy";

function setMeta(selector: string, attribute: "content" | "href", value: string) {
  document.head.querySelector(selector)?.setAttribute(attribute, value);
}

// These pages are not in the app's own route list (that would put the saints list in every download), so each sets
// its title, description and canonical address itself when it opens. The build writes the same into its HTML file.
function useGuideMeta(page: GuidePage) {
  useEffect(() => {
    const url = `${SITE_ORIGIN}${page.path}`;
    document.title = page.title;
    setMeta('link[rel="canonical"]', "href", url);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[property="og:title"]', "content", page.title);
    setMeta('meta[name="twitter:title"]', "content", page.title);
    setMeta('meta[name="description"]', "content", page.description);
    setMeta('meta[property="og:description"]', "content", page.description);
    setMeta('meta[name="twitter:description"]', "content", page.description);
  }, [page]);
}

const siteNav = (
  <footer className={css.footer}>
    <nav aria-label="Site" className={css.footerNav}>
      <Link to="/feasts" className={css.footerLink}>Feasts and fasts</Link>
      <Link to="/saint-prayers" className={css.footerLink}>Prayers to the saints</Link>
      <Link to="/about" className={css.footerLink}>About</Link>
      <Link to="/download" className={css.footerLink}>Install</Link>
    </nav>
  </footer>
);

// Opened from the web, the page carries its own masthead and main landmark. Inside the app shell, the shell's header
// and tab bar take their place.
function Shell({ children }: { children: ReactNode }) {
  const inShell = useContext(InShell);
  if (inShell) {
    return (
      <div>
        {children}
        {siteNav}
      </div>
    );
  }
  return (
    <div className={css.page}>
      <header className={css.header}>
        <Link to="/" className={css.brand}>
          {/* Sized here as well, so the prerendered page never draws a screen-wide mark before its stylesheet loads. */}
          <span className={css.brandMark} style={{ display: "block", flexShrink: 0, width: "2.25rem", height: "2.25rem" }}>
            <BrandMark detail="simple" className={css.brandMarkSvg} />
          </span>
          <span className={css.brandName}>Nepsis Shield</span>
        </Link>
        <Button asChild variant="ghost">
          <Link to="/today" state={LOOK_AROUND_STATE}>
            Open the app
          </Link>
        </Button>
      </header>
      <main id="main-content" className={css.main}>
        {children}
      </main>
      {siteNav}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={css.section}>
      <h2 className={css.sectionTitle}>{title}</h2>
      <div className={css.sectionBody}>{children}</div>
    </section>
  );
}

// For visitors from the web. Inside the app shell, someone who has not used the app yet (a reader from a search) still
// gets a quiet way to install it; anyone who has used it sees nothing here.
function KeepItInTheApp({ line }: { line: string }) {
  const inShell = useContext(InShell);
  const [newcomer] = useState(() => inShell && !getStoredItem<boolean>(ONBOARDING_KEY) && !getStoredItem<boolean>(BEEN_HERE_KEY));
  if (inShell) {
    if (!newcomer) return null;
    return (
      <p className={css.keepQuiet}>
        <Link to="/download" className={css.keepQuietLink}>Install Nepsis Shield</Link>, free and with no account. It works with no signal.
      </p>
    );
  }
  return (
    <section className={css.keep}>
      <p className={classes("scripture-text", css.keepLine)}>{line}</p>
      <div className={css.keepActions}>
        <Button asChild className={css.keepPrimary}>
          <Link to="/today">Open Nepsis Shield</Link>
        </Button>
        <Button asChild variant="outline" className={css.keepSecondary}>
          <Link to="/download">Install on your phone</Link>
        </Button>
      </div>
      <p className={css.keepNote}>Free, with no account. It works with no signal.</p>
    </section>
  );
}

// Dates follow the calendar chosen in Settings. The build has no settings, so the prerendered pages show the New
// Calendar with the Orthodox Pascha (the default) until the app starts and puts the person's own calendar in.
function useChurchCalendar(): ChurchCalendar {
  return useSettings().settings.calendarMode;
}

const CALENDAR_NAMES: Record<ChurchCalendar, string> = {
  gregorian: "the New Calendar",
  julian: "the Old Calendar",
  western: "the New Calendar, with Pascha kept with Rome",
};

function sameDay(a: Date, b: Date) {
  return a.getTime() === b.getTime();
}

/** "November 15 to December 24, 2026"; one line for a one-day fast; "until ..." for a fast already under way. */
function fastRange(season: SeasonInstance, now: Date) {
  if (season.length === 1) return `${format(season.start, "MMMM d, yyyy")}, one day this year`;
  if (season.start <= dateOnly(now)) return `under way now, until ${format(season.end, "MMMM d, yyyy")}`;
  return `${format(season.start, "MMMM d")} to ${format(season.end, "MMMM d, yyyy")}`;
}

const FEASTS_PARENT = { to: "/feasts", label: "Feasts and fasts" };
const SAINT_PRAYERS_PARENT = { to: "/saint-prayers", label: "Prayers to the saints" };
const LEARN_PARENT = { to: "/learn", label: "Learn" };

// Feast

function FeastPage({ slug }: { slug: string }) {
  const feast = GREAT_FEASTS.find((item) => item.slug === slug)!;
  const calendar = useChurchCalendar();
  const now = new Date();
  const next = nextFeastDate(feast, now, "gregorian");
  const nextOld = nextFeastDate(feast, now, "julian");
  // A feast set by Pascha falls on one day for the New and Old Calendars; parishes that keep Pascha with Rome may
  // keep it on another.
  const nextRome = nextFeastDate(feast, now, "western");
  const romeDiffers = !feast.fixed && calendar === "western" && !sameDay(nextRome, next);
  const shown = romeDiffers ? nextRome : next;
  const following = nextFeastDate(feast, new Date(shown.getFullYear() + 1, 0, 1), feast.fixed || calendar !== "western" ? "gregorian" : "western");
  const setByPascha = feast.slug === "pascha" ? "" : ", since its date is set by Pascha";
  return (
    <article>
      <PageHead title={feast.name} parent={FEASTS_PARENT} className={css.head} />
      <p className={classes("scripture-text", css.lead)}>
        {feast.fixed
          ? `Next kept on ${format(next, LONG)} on the New Calendar, and ${format(nextOld, LONG)} on the Old Calendar.`
          : romeDiffers
            ? `Next kept on ${format(nextRome, LONG)} on your calendar, with Pascha kept with Rome, and on ${format(next, LONG)} where the Orthodox date of Pascha is kept.`
            : `Next kept on ${format(next, LONG)}, on both the New and the Old Calendar${setByPascha}.`}
      </p>
      {feast.greeting ? (
        <p className={css.greeting}>
          The greeting: <span className={css.greetingWords}>{feast.greeting.greeting}</span> And the answer:{" "}
          <span className={css.greetingWords}>{feast.greeting.response}</span>
        </p>
      ) : null}
      <div className={css.leadGap} />
      <Section title="The feast">
        {feast.about.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </Section>
      <Section title="Dates">
        <ul className={css.dates}>
          <li>{format(shown, LONG)}{feast.fixed ? " (New Calendar)" : romeDiffers ? " (Pascha with Rome)" : ""}</li>
          {feast.fixed ? <li>{format(nextOld, LONG)} (Old Calendar)</li> : null}
          {romeDiffers ? <li>{format(next, LONG)} (Orthodox Pascha)</li> : null}
          <li>{format(following, LONG)}{feast.fixed ? " (New Calendar, the year after)" : romeDiffers ? " (Pascha with Rome, the year after)" : " (the year after)"}</li>
        </ul>
      </Section>
      <Section title="The services and hymns">
        <p>The day&rsquo;s readings, hymns and lives of the saints are on the Orthodox Church in America&rsquo;s calendar.</p>
        <a href={ocaLivesUrl(next)} target="_blank" rel="noopener noreferrer" className={css.external}>
          The feast on the OCA calendar <ExternalLink />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </Section>
      <KeepItInTheApp line="Keep the feast with the day's prayers, readings and saints, every morning and evening." />
    </article>
  );
}

// Fast

// The feast each fast leads to, with its page where the guide has one. Great Lent leads into Holy Week and Pascha.
const FAST_LEADS_TO: Partial<Record<SeasonId, { name: string; path?: string; also?: { name: string; path: string } }>> = {
  "great-lent": { name: "Holy Week", path: "/fasts/holy-week", also: { name: "Pascha", path: "/feasts/pascha" } },
  "holy-week": { name: FEAST_AFTER_FAST["holy-week"] ?? "Pascha", path: "/feasts/pascha" },
  "apostles-fast": { name: FEAST_AFTER_FAST["apostles-fast"] ?? "The Holy Apostles Peter and Paul" },
  "dormition-fast": { name: FEAST_AFTER_FAST["dormition-fast"] ?? "The Dormition of the Theotokos", path: "/feasts/dormition" },
  "nativity-fast": { name: FEAST_AFTER_FAST["nativity-fast"] ?? "The Nativity of Christ", path: "/feasts/nativity-of-christ" },
};

// The season's own prayers, only where the app already has the text. The Prayer of St. Ephrem is prayed from the
// start of Great Lent through Holy Wednesday.
const ST_EPHREM = SHARED_PRAYERS.find((prayer) => prayer.id === "st-ephrem");
const SEASON_PRAYERS: Partial<Record<SeasonId, Array<{ prayer: SharedPrayer; note: string }>>> = ST_EPHREM
  ? {
      "great-lent": [{ prayer: ST_EPHREM, note: "Prayed with prostrations through Great Lent until Holy Wednesday. Take it out of your prayers again after that." }],
      "holy-week": [{ prayer: ST_EPHREM, note: "Prayed until Holy Wednesday." }],
    }
  : {};

// Today in the fast: the day as the Church counts it ("Nativity Fast, day 12 of 40"), the day's fasting from the
// calendar the app keeps for offline use (left out until it has loaded), and the day's verse and practice.
function TodayInTheFast({ season, index, calendar }: { season: SeasonInstance; index: number; calendar: ChurchCalendar }) {
  const { query } = useDailyCalendar();
  const day = journeyDay(season, index, calendar);
  const badge = query.data ? fastBadge(query.data.fasting) : null;
  const fast = badge ? (badge.kind === "free" ? "No fast today." : `Fasting today: ${badge.label.charAt(0).toLowerCase()}${badge.label.slice(1)}.`) : null;
  return (
    <Section title="Today">
      <p className={css.dayCount}>
        {season.name}, day {index + 1} of {season.length}
      </p>
      {/* The day's own fasting, from the calendar; how the season is kept in general is under "How it is kept". */}
      {fast ? <p>{fast}</p> : null}
      <div>
        {/* Most days are titled "Nativity Fast, day 34", already said above; a named day ("Sunday of the Forefathers") shows. */}
        {day.title.startsWith(`${season.name}, day`) ? null : <p className={css.dayTitle}>{day.title}</p>}
        <p className={css.dayPractice}>{day.theme}</p>
      </div>
      {day.prayer ? (
        <figure>
          {/* Named for the day, not the citation, so the player does not read out "Isaiah 9:6 (LXX, Brenton)". */}
          <ListenButton name={`Today's prayer in ${fastWithArticle(season.id, season.name)}`} lines={[day.prayer.text]} />
          <blockquote className={classes("scripture-text", css.dayPrayer)}>{day.prayer.text}</blockquote>
          <figcaption className={css.prayerSource}>{day.prayer.source}</figcaption>
        </figure>
      ) : null}
      <p className={css.dayPractice}>{day.practice}</p>
    </Section>
  );
}

function FastPage({ id }: { id: SeasonId }) {
  const calendar = useChurchCalendar();
  const easternCatholic = isEasternCatholic(getTradition(useSettings().settings));
  const inShell = useContext(InShell);
  const now = new Date();
  const seasonNew = upcomingFast(id, now, "gregorian");
  const seasonOld = upcomingFast(id, now, "julian");
  const seasonRome = upcomingFast(id, now, "western");
  // The day-by-day list follows the person's own calendar.
  const season = calendar === "julian" ? seasonOld : calendar === "western" ? seasonRome : seasonNew;
  if (!season || !seasonNew) return <NotFound />;
  const days = Array.from({ length: season.length }, (_, index) => ({ index, day: journeyDay(season, index, calendar) }));
  const todayIndex = Math.round((dateOnly(now).getTime() - season.start.getTime()) / 86_400_000);
  const underWay = todayIndex >= 0 && todayIndex < season.length;
  const range = (item: SeasonInstance) =>
    item.length === 1 ? `${format(item.start, LONG)} (one day)` : `${format(item.start, "MMMM d")} to ${format(item.end, LONG)}`;
  const differs = (other: SeasonInstance | null): other is SeasonInstance =>
    other !== null && (!sameDay(other.start, seasonNew.start) || !sameDay(other.end, seasonNew.end));
  const romeDiffers = calendar === "western" && differs(seasonRome);
  const oldDiffers = differs(seasonOld);
  const dates = [
    romeDiffers && seasonRome ? `${range(seasonRome)} on your calendar, with Pascha kept with Rome` : "",
    oldDiffers
      ? `${range(seasonNew)} on the New Calendar${romeDiffers ? " with the Orthodox Pascha" : ""}`
      : `${range(seasonNew)} on both the New and the Old Calendar${romeDiffers ? " with the Orthodox Pascha" : ""}`,
    oldDiffers && seasonOld ? `${range(seasonOld)} on the Old Calendar` : "",
  ].filter(Boolean);
  const name = fastWithArticle(season.id, season.name);
  const leadsTo = FAST_LEADS_TO[season.id];
  const feastDay = new Date(season.end.getFullYear(), season.end.getMonth(), season.end.getDate() + 1);
  const prayers = SEASON_PRAYERS[season.id] ?? [];
  return (
    <article>
      <PageHead title={`${fastWithArticle(season.id, season.name, true)} ${season.start.getFullYear()}`} parent={FEASTS_PARENT} className={css.head} />
      <p className={classes("scripture-text", css.lead)}>
        {dates.join("; ")}. {season.length === 1 ? "One day." : `${season.length} days.`}
      </p>
      <div className={css.leadGap} />
      {underWay ? <TodayInTheFast season={season} index={todayIndex} calendar={calendar} /> : null}
      <Section title="The fast">
        <p>{season.summary}</p>
      </Section>
      <Section title="How it is kept">
        <p>{seasonFastingNote(season, easternCatholic)}</p>
        <p className={css.advice}>Ask your {easternCatholic ? "pastor" : "priest"} how to keep it with your health, work and duty in mind.</p>
      </Section>
      {prayers.length ? (
        <Section title="The season's prayer">
          {prayers.map(({ prayer, note }) => (
            <div key={prayer.id} className={css.seasonPrayer}>
              <p className={css.dayTitle}>{prayer.title}</p>
              <ListenButton name={prayer.title} lines={prayer.lines} />
              {prayer.lines.map((line) => (
                <p key={line} className={classes("scripture-text", css.prayer)}>{line}</p>
              ))}
              <AddToMyPrayers
                prayer={SHARED_FITS[prayer.id] ? { id: `shared:${prayer.id}`, title: prayer.title, fit: SHARED_FITS[prayer.id] } : null}
                className={css.addToPrayers}
              />
              <p className={css.advice}>{note}</p>
            </div>
          ))}
        </Section>
      ) : null}
      {inShell ? (
        <>
          <Section title="Keep it with others">
            <p>Send someone this page and keep {name} together. No one sees who prays or how often.</p>
            <div className={css.shareRow}>
              <ShareSeasonButton season={season} />
              <FastRemindersButton today={now} calendar={calendar} />
            </div>
          </Section>
          <Section title="Fewer screens">
            <MediaFast />
          </Section>
        </>
      ) : null}
      <Section title="Day by day">
        <ol className={css.days}>
          {days.map(({ index, day }) => (
            <li key={index} aria-current={index === todayIndex ? "date" : undefined} className={classes(index === todayIndex && css.dayToday)}>
              <p className={css.dayDate}>
                Day {index + 1}, {format(new Date(season.start.getFullYear(), season.start.getMonth(), season.start.getDate() + index), "EEEE, MMMM d")}
                {index === todayIndex ? <span className={css.todayMark}>, today</span> : null}
              </p>
              <p className={css.dayTitle}>{day.title}</p>
              {day.prayer ? <p className={classes("scripture-text", css.dayPrayer)}>{day.prayer.text}</p> : null}
              <p className={css.dayPractice}>{day.practice}</p>
            </li>
          ))}
        </ol>
      </Section>
      {leadsTo ? (
        <Section title="At the end, the feast">
          <p>
            {season.id === "great-lent" ? "Great Lent ends on the Friday before Lazarus Saturday. " : ""}
            {leadsTo.path ? <Link to={leadsTo.path} className={css.entryLink}>{leadsTo.name}</Link> : leadsTo.name}
            {season.id === "great-lent" ? null : `, ${format(feastDay, LONG)}`}
            {leadsTo.also ? (
              <>
                {" "}follows, and then <Link to={leadsTo.also.path} className={css.entryLink}>{leadsTo.also.name}</Link>.
              </>
            ) : "."}
          </p>
        </Section>
      ) : null}
      <KeepItInTheApp line={`Keep ${name} day by day: each morning the app opens on that day's prayer and practice.`} />
    </article>
  );
}

// Saint

// Saints whose page also has a full prayer from a church prayer book, by the saint's id there (SAINT_PRAYERS).
// St. John the Forerunner's page prayer is already the book's, so it is not listed.
const BOOK_SAINT_IDS: Record<string, string> = {
  "nicholas-the-wonderworker": "nicholas",
  "herman-of-alaska": "herman",
  "innocent-of-alaska": "innocent_alaska",
  "archangel-michael": "michael",
};

function BookSaintSection({ saintId }: { saintId: string }) {
  const { settings } = useSettings();
  const prayers = useBookPrayers(settings.westernRite)?.filter((prayer) => prayer.saintId === saintId) ?? [];
  if (!prayers.length) return null;
  return (
    <Section title="A longer prayer">
      {prayers.map((prayer) => {
        const fit = churchBookFit(prayer);
        return (
          <div key={prayer.id} className={css.seasonPrayer}>
            <p className={css.dayTitle}>{prayer.title}</p>
            <ListenButton name={prayer.title} lines={prayedLines(prayer.lines)} />
            {prayer.lines.map((line, index) =>
              isRubricLine(line) ? (
                <p key={index} className={classes("rubric", css.prayer)}>{rubricText(line)}</p>
              ) : (
                <p key={index} className={classes("scripture-text", css.prayer)}>{line}</p>
              ),
            )}
            <AddToMyPrayers prayer={fit ? { id: `churchbook:${prayer.id}`, title: prayer.title, fit } : null} className={css.addToPrayers} />
            <p className={css.prayerSource}>{CHURCH_BOOKS[prayer.book].credit}</p>
          </div>
        );
      })}
    </Section>
  );
}

function SaintPage({ slug }: { slug: string }) {
  const saint = GUIDE_SAINTS.find((item) => item.slug === slug)!;
  const feast = saintFeast(saint);
  const year = new Date().getFullYear();
  return (
    <article>
      <PageHead title={`Prayer to ${saint.name.replace(/^Holy /, "the Holy ")}`} parent={SAINT_PRAYERS_PARENT} className={css.head} />
      <p className={classes("scripture-text", css.lead)}>
        Asked for help {saint.needs.map((item) => item.note.replace(/\.$/, "").replace(/^For /, "for ")).join("; ")}.
      </p>
      <div className={css.leadGap} />
      <Section title="The prayer">
        <ListenButton name={`Prayer to ${saint.name.replace(/^Holy /, "the Holy ")}`} lines={[saint.prayer]} />
        <p className={classes("scripture-text drop-cap", css.prayer)}>{saint.prayer}</p>
        <AddToMyPrayers
          prayer={{ id: `need:${placementKey(saint.needs[0].need)}`, title: needTitle(saint.name, saint.needs[0].need), fit: SAINT_PAGE_FIT }}
          className={css.addToPrayers}
        />
        <p className={css.advice}>
          {saint.source ? `From ${saint.source}.` : "A short prayer written for this app."}{" "}
          {OCA_LIFE_FOR_GUIDE_SAINT[slug] ? "The troparion and kontakion are with the life below." : <>Your parish has the saint&rsquo;s troparion and kontakion.</>}
        </p>
      </Section>
      {BOOK_SAINT_IDS[slug] ? <BookSaintSection saintId={BOOK_SAINT_IDS[slug]} /> : null}
      {feast ? (
        <Section title="Feast day">
          <p>
            {format(fixedDate(year, feast.month, feast.day, "gregorian"), "MMMM d")} on the New Calendar,{" "}
            {format(fixedDate(year, feast.month, feast.day, "julian"), "MMMM d")} on the Old Calendar.
          </p>
        </Section>
      ) : null}
      <Section title="The life">
        {OCA_LIFE_FOR_GUIDE_SAINT[slug] ? (
          <Link to={ocaSaintPath(OCA_LIFE_FOR_GUIDE_SAINT[slug])} className={css.external}>
            Read the life, with the troparion and kontakion
          </Link>
        ) : (
          <a href={ocaSaintSearchUrl(saint.search)} target="_blank" rel="noopener noreferrer" className={css.external}>
            Read the life on the OCA website <ExternalLink />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </Section>
      <KeepItInTheApp line="Keep this prayer with you and add the saint's feast as a name-day reminder." />
    </article>
  );
}

// Indexes

function FeastsIndex() {
  const calendar = useChurchCalendar();
  const tradition = getTradition(useSettings().settings);
  const now = new Date();
  const feasts = GREAT_FEASTS.map((feast) => ({ feast, next: nextFeastDate(feast, now, calendar) })).sort((a, b) => a.next.getTime() - b.next.getTime());
  // Soonest first, so a fast already under way comes at the top.
  const fasts = GUIDE_FASTS.map((id) => upcomingFast(id, now, calendar))
    .filter((season): season is SeasonInstance => season !== null)
    .sort((a, b) => a.start.getTime() - b.start.getTime());
  return (
    <article>
      {/* The prerendered page keeps "Orthodox" (the default); an Eastern Catholic reader sees "Byzantine" once settings load. */}
      <PageHead title={`Feasts and fasts of the ${traditionWord(tradition)} Church`} parent={LEARN_PARENT} className={css.head} />
      <p className={classes("scripture-text", css.lead)}>
        Pascha, the Twelve Great Feasts and the fasts of the year, soonest first. Dates are on {CALENDAR_NAMES[calendar]}, the calendar chosen
        in Settings; each page gives the other calendars too.
      </p>
      <div className={css.leadGap} />
      <Section title="The great feasts">
        <ul className={css.entries}>
          {feasts.map(({ feast, next }) => (
            <li key={feast.slug}>
              <Link to={`/feasts/${feast.slug}`} className={css.entryLink}>{feast.name}</Link>
              <span className={css.entryDate}>{format(next, "MMMM d, yyyy")}</span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="The fasts">
        <ul className={css.entries}>
          {fasts.map((season) => (
            <li key={season.id}>
              <Link to={`/fasts/${season.id}`} className={css.entryLink}>{fastWithArticle(season.id, season.name, true)}</Link>
              <span className={css.entryDate}>{fastRange(season, now)}</span>
            </li>
          ))}
        </ul>
      </Section>
      <KeepItInTheApp line="Each day the app opens on the day's icon, feast or fast, readings and saints." />
    </article>
  );
}

function SaintsIndex() {
  const saints = [...GUIDE_SAINTS].sort((a, b) => a.name.replace(/^(Saints?|Holy) /, "").localeCompare(b.name.replace(/^(Saints?|Holy) /, "")));
  return (
    <article>
      <PageHead title="Prayers to the saints" parent={LEARN_PARENT} className={css.head} />
      <p className={classes("scripture-text", css.lead)}>Short prayers to the saints Orthodox Christians ask for help, each with what they are asked for.</p>
      <div className={css.leadGap} />
      <Section title="Saints by name">
        <ul className={css.saintEntries}>
          {saints.map((saint) => (
            <li key={saint.slug}>
              <Link to={`/saints/${saint.slug}`} className={css.entryLink}>{saint.name}</Link>
              <p className={css.entryNote}>{saint.needs.map((item) => item.need).join(", ")}</p>
            </li>
          ))}
        </ul>
      </Section>
      <KeepItInTheApp line="Find the saint for any need, and keep the saints of each day, in the app." />
    </article>
  );
}

/** Every guide page, chosen by address; also used by the build to pre-render each one. */
export function ChurchGuidePage({ path }: { path: string }) {
  const page = guidePage(path);
  if (!page) return <NotFound />;
  return <GuideBody page={page} />;
}

function GuideBody({ page }: { page: GuidePage }) {
  useGuideMeta(page);
  return (
    <Shell>
      {page.kind === "hub" && page.slug === "feasts" ? <FeastsIndex /> : null}
      {page.kind === "hub" && page.slug === "saint-prayers" ? <SaintsIndex /> : null}
      {page.kind === "feast" ? <FeastPage slug={page.slug} /> : null}
      {page.kind === "fast" ? <FastPage id={page.slug as SeasonId} /> : null}
      {page.kind === "saint" ? <SaintPage slug={page.slug} /> : null}
    </Shell>
  );
}

export default function ChurchGuide() {
  const { pathname } = useLocation();
  return <ChurchGuidePage path={pathname} />;
}
