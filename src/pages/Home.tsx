import { Link, Navigate } from "react-router";
import { useEffect, useState } from "react";
import { DayIconBanner } from "@/components/app/DayIconBanner";
import { useDailyCalendar } from "@/hooks/useDailyCalendar";
import { Capacitor } from "@capacitor/core";
import { Button } from "@/components/ui/button";
import { classes } from "@/lib/classes";
import { BrandMark } from "@/components/app/BrandMark";
import { LOOK_AROUND_STATE, ONBOARDING_KEY } from "@/lib/appEvents";
import { getStoredItem } from "@/lib/deviceStorage";
import { useSettings } from "@/hooks/useSettings";
import { BEEN_HERE_KEY } from "@/lib/recentPlaces";
import { buildFlow, recommendedTime } from "@/content/dailyPrayerSteps";
import { getTradition } from "@/lib/tradition";
import type { ChurchCalendar } from "@/lib/fastingSeasons";
import { TRUST_LINE } from "@/lib/trustLine";
import css from "./Home.module.css";

// Someone who has set up their rule, or who opened the installed app, goes straight to Today.
function shouldSkipHome() {
  if (Capacitor.isNativePlatform()) return true;
  if (getStoredItem<boolean>(ONBOARDING_KEY)) return true;
  if (getStoredItem<boolean>(BEEN_HERE_KEY)) return true;
  try {
    return window.matchMedia("(display-mode: standalone)").matches;
  } catch {
    return false;
  }
}

// The main way in starts the short setup (church, calendar, rule, look); "Open the app" in the header looks around first.
function StartButton({ western }: { western: boolean }) {
  const [destination, setDestination] = useState("/pray?tab=daily");
  useEffect(() => {
    const time = recommendedTime();
    const westernTabs = { morning: "lauds-west", evening: "vespers-west", night: "compline-west" };
    setDestination(western ? `/pray?tab=${westernTabs[time]}` : `/pray?tab=daily&begin=${time}`);
  }, [western]);
  return (
    <Button asChild className={css.startButton}>
      <Link to={destination}>Start praying</Link>
    </Button>
  );
}

// The page opens on what the app is and the one button, so both sit in the first screen of a phone.
function HeroStatement({ western }: { western: boolean }) {
  return (
    <div className={css.hero}>
      <h1 className={css.heroTitle}>Orthodox prayer for every day</h1>
      <p className={css.heroLead}>
        Morning, evening and night prayers, the day&rsquo;s readings and saints, and the fasts of the Church year. It works with
        no signal.
      </p>
      <div className={css.heroAction}>
        <StartButton western={western} />
        <Link to="/today" className={css.setupLink}>Set up your prayer rule</Link>
        <p className={css.trust}>{TRUST_LINE}</p>
        <p className={css.serviceNote}>Includes prayers for military members, first responders and chaplains.</p>
      </div>
    </div>
  );
}

// Under it, today as the Church keeps it: the day's icon and feast, the fast and tone, and the readings. The icon
// changes every day, so the page is never the same twice. The icon's height is set before the file arrives, so
// nothing below it moves when it loads.
function TodayHeroLive() {
  const { today, settings, query } = useDailyCalendar();
  const readings = query.data
    ? [query.data.readings.epistle, query.data.readings.gospel]
        .filter(Boolean)
        .map((reading) => reading?.display ?? reading?.short_display ?? reading?.description)
        .join(" and ")
    : "";
  return (
    <section aria-label="Today preview" className={classes(css.hero, css.heroLive)}>
      <p className={css.previewLabel}>Today in the Church</p>
      <DayIconBanner
        headingLevel="h2"
        today={today}
        calendar={settings.calendarMode}
        saints={query.data?.saints}
        tone={query.data?.tone?.value}
        fasting={query.data?.fasting}
      />
      {/* The line keeps its height while the readings load, so the page below does not jump. */}
      <p className={classes("scripture-text", css.readings)}>{readings ? <>Today&rsquo;s readings: {readings}.</> : null}</p>
    </section>
  );
}

// The opening of the morning prayers as the app prays them today: from Pascha to its Leave-taking "Christ is risen"
// takes the place of "O Heavenly King", and from the Ascension to Pentecost it is left out (buildFlow does this).
function OpeningExcerpt({ calendar }: { calendar: ChurchCalendar }) {
  const opening = buildFlow("morning", "standard", { day: new Date(), calendar }).find(
    (step) => step.title === "O Heavenly King" || step.title === "Christ is risen",
  );
  return (
    <figure className={css.excerpt} aria-label="From the morning prayers">
      <p className="rubric">Make the sign of the Cross, and begin.</p>
      <p className={classes("scripture-text drop-cap", css.excerptLine)}>
        In the name of the Father, and of the Son, and of the Holy Spirit. Amen.
      </p>
      <p className={classes("scripture-text", css.excerptLine)}>Glory to Thee, our God, glory to Thee.</p>
      {opening ? (
        <>
          <p className={classes("rubric", css.excerptRubric)}>{opening.title}</p>
          {opening.body.map((line) => (
            <p key={line} className={classes("scripture-text", css.excerptPrayer)}>{line}</p>
          ))}
        </>
      ) : null}
    </figure>
  );
}

export default function Home() {
  const { settings } = useSettings();
  if (shouldSkipHome()) return <Navigate to="/today" replace />;

  return (
    <div className={css.page}>
      <header className={css.header}>
        <Link to="/" className={css.brand}>
          <BrandMark detail="simple" className={css.brandMark} />
          <span className={css.brandName}>Nepsis Shield</span>
        </Link>
        <Button asChild variant="ghost">
          <Link to="/today" state={LOOK_AROUND_STATE}>Open the app</Link>
        </Button>
      </header>

      <main id="main-content">
        <div className={css.intro}>
          <HeroStatement western={getTradition(settings) === "western-rite"} />
          <TodayHeroLive />
        </div>

        <section aria-labelledby="what-it-is">
          <div className={css.about}>
            <div>
              <h2 id="what-it-is" className={css.aboutTitle}>A prayer book for every day, and for those who serve</h2>
              <p className={classes("scripture-text", css.aboutText)}>
                <em>Nepsis</em> is the Church&rsquo;s word for watchfulness: keeping the heart awake to God. It also carries
                prayers for those who keep watch over others: military, police, fire, EMS, dispatch, corrections and chaplains.
              </p>
              <p className={classes("scripture-text", css.aboutText)}>
                Byzantine Catholics (Melkite, Ruthenian, Ukrainian) pray these same prayers.
              </p>
            </div>
            <OpeningExcerpt calendar={settings.calendarMode} />
          </div>
        </section>

      </main>

      <footer className={css.footer}>
        <nav aria-label="Site" className={css.footerNav}>
          <Link to="/feasts" className={css.footerLink}>Feasts and fasts</Link>
          <Link to="/saint-prayers" className={css.footerLink}>Prayers to the saints</Link>
          <Link to="/about" className={css.footerLink}>About</Link>
          <Link to="/download" className={css.footerLink}>Install</Link>
          <Link to="/privacy-policy" className={css.footerLink}>Privacy</Link>
          <Link to="/terms" className={css.footerLink}>Terms</Link>
          <span className={css.dedication}>Under the protection of St Michael the Archangel</span>
        </nav>
      </footer>
    </div>
  );
}
