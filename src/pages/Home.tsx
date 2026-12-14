import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router";
import { DayIconBanner } from "@/components/app/DayIconBanner";
import { useDailyCalendar } from "@/hooks/useDailyCalendar";
import { Capacitor } from "@capacitor/core";
import { Button } from "@/components/ui/button";
import { classes } from "@/lib/classes";
import { BrandMark } from "@/components/app/BrandMark";
import { ONBOARDING_KEY } from "@/components/app/QuickStartDialog";
import { LOOK_AROUND_STATE } from "@/lib/appEvents";
import { getStoredItem } from "@/lib/deviceStorage";
import { BEEN_HERE_KEY } from "@/lib/recentPlaces";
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

function StartButton() {
  return (
    <Button asChild className={css.startButton}>
      <Link to="/today">Open today&rsquo;s prayers</Link>
    </Button>
  );
}

// The opening is today, as the Church keeps it: the day's icon and feast, the fast and tone, and the readings. The
// icon changes every day, so the page is never the same twice.
// Shown once the page is running in the browser (the calendar is the visitor's own day); before that, and for search
// engines, the plain statement of what the app is.
function TodayHero() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? <TodayHeroLive /> : <HeroStatement />;
}

function HeroStatement() {
  return (
    <div className={css.hero}>
      <h1 className={css.heroTitle}>Orthodox prayer for every day</h1>
      <p className={css.heroLead}>
        Morning, evening and night prayers, the day&rsquo;s readings and saints, and the fasts of the Church year.
      </p>
      <p className={css.heroLead}>Byzantine Catholics (Melkite, Ruthenian, Ukrainian) pray these same prayers and are welcome.</p>
    </div>
  );
}

function TodayHeroLive() {
  const { today, settings, query } = useDailyCalendar();
  const readings = query.data
    ? [query.data.readings.epistle, query.data.readings.gospel]
        .filter(Boolean)
        .map((reading) => reading?.display ?? reading?.short_display ?? reading?.description)
        .join(" and ")
    : "";
  return (
    <section aria-label="Today" className={classes(css.hero, css.heroLive)}>
      <DayIconBanner
        today={today}
        calendar={settings.calendarMode}
        saints={query.data?.saints}
        tone={query.data?.tone?.value}
        fasting={query.data?.fasting}
      />
      {readings ? <p className={classes("scripture-text", css.readings)}>Today&rsquo;s readings: {readings}.</p> : null}
      <p className={css.heroLead}>Byzantine Catholics (Melkite, Ruthenian, Ukrainian) pray these same prayers and are welcome.</p>
    </section>
  );
}

export default function Home() {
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
        <TodayHero />

        <section aria-labelledby="what-it-is">
          <div className={css.about}>
            <div>
              <h2 id="what-it-is" className={css.aboutTitle}>A prayer book for those who serve</h2>
              <p className={classes("scripture-text", css.aboutText)}>
                Morning, evening and night prayers, the day&rsquo;s readings and saints, and the fasts of the Church year. Free, with
                no account, and it works with no signal.
              </p>
              <p className={classes("scripture-text", css.aboutText)}>
                <em>Nepsis</em> is the Church&rsquo;s word for watchfulness: keeping the heart awake to God.
              </p>
              <div className={css.aboutAction}>
                <StartButton />
              </div>
            </div>
            <figure className={css.excerpt} aria-label="From the morning prayers">
              <p className="rubric">Make the sign of the Cross, and begin.</p>
              <p className={classes("scripture-text drop-cap", css.excerptLine)}>
                In the name of the Father, and of the Son, and of the Holy Spirit. Amen.
              </p>
              <p className={classes("scripture-text", css.excerptLine)}>Glory to Thee, our God, glory to Thee.</p>
              <p className={classes("rubric", css.excerptRubric)}>O Heavenly King</p>
              <p className={classes("scripture-text", css.excerptPrayer)}>
                O Heavenly King, the Comforter, the Spirit of Truth, Who art everywhere and fillest all things, Treasury of blessings
                and Giver of life: come and abide in us, and cleanse us from every impurity, and save our souls, O Good One.
              </p>
            </figure>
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
