import { useContext, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { InShell } from "@/components/app/PageContainer";
import { PageHead } from "@/components/app/PageHead";
import { LOOK_AROUND_STATE, ONBOARDING_KEY } from "@/lib/appEvents";
import { getStoredItem } from "@/lib/deviceStorage";
import { BEEN_HERE_KEY } from "@/lib/recentPlaces";
import { CURRENT_VERSION } from "@/lib/releaseInfo";
import { CONTACT_URL, OPERATOR_NAME } from "@/lib/publicSite";
import { classes } from "@/lib/classes";
import { COMMONS_CREDITS } from "@/lib/tilePictures";
import { CHURCH_BOOKS, type ChurchBookId } from "@/content/churchBooks/types";
import css from "./About.module.css";

// One line per work: a Commons icon cut for both a tile and a saint is credited once.
const COMMONS_WORKS = COMMONS_CREDITS.filter(
  (credit, index, all) => all.findIndex((other) => (other.url ?? other.title) === (credit.url ?? credit.title)) === index,
);

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={css.section}>
      <h2 id={id} className={css.sectionTitle}>{title}</h2>
      <div className={classes("scripture-text", css.sectionBody)}>{children}</div>
    </section>
  );
}

function Source({ name, href, children }: { name: string; href: string; children: ReactNode }) {
  return (
    <li>
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes(css.link, css.sourceLink)}>
        {name}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      <span className={css.quiet}>. {children}</span>
    </li>
  );
}

// What each church prayer book gives the app, said after its title and publisher.
const CHURCH_BOOK_USE: Record<ChurchBookId, string> = {
  "stm-2019": "Morning prayers, prayers through the day, at table and before sleep.",
  "terryville-2014": "Prayers for many needs, to the saints, before and after Holy Communion, and for the departed.",
  "st-andrew-1996": "Western Rite prayers, the Litany, the Stations of the Cross and the Psalter.",
  "orthodox-ritual-2016": "Western Rite litanies, prayers for the dying and the offices for the departed.",
};

// About, set like the front matter of a prayer book: what it is, what it is not, who made it. Where the texts come
// from sits folded at the end, for anyone who wants it.
export default function About() {
  const inShell = useContext(InShell);
  // Someone arriving from a search or a shared link has no app to go back to and no Me page yet.
  const [newcomer] = useState(() => !getStoredItem<boolean>(ONBOARDING_KEY) && !getStoredItem<boolean>(BEEN_HERE_KEY));
  const body = (
    <>
      <PageHead
        title="About Nepsis Shield"
        parent={newcomer ? undefined : { to: "/me", label: "Me" }}
        actions={
          // Someone who has used the app already has the Me link above and the tab bar, so only a newcomer gets a way in.
          newcomer ? (
            <Button asChild variant="outline" size="sm">
              <Link to="/today" state={LOOK_AROUND_STATE}>Open the app</Link>
            </Button>
          ) : undefined
        }
        className={css.head}
      />

        <Section id="what-it-is" title="What it is">
          <p>
            An Orthodox prayer companion for keeping watch. <em>Nepsis</em> is the Church&rsquo;s word for watchfulness: staying awake to
            God and guarding the heart.
          </p>
          <p>
            Everyone keeps watch over someone: a family, their own heart, a post. The app gives daily prayer,
            Scripture, the saints and the fasts to all of them, under the protection of St Michael the Archangel.
          </p>
          <p>
            Some people keep watch over others for a living: military, police, fire, EMS, dispatch, corrections and chaplains. For them
            the app adds the Life and service guide, the warrior saints and the Canon for the Fallen. Choose a service role in Settings
            to see that support first.
          </p>
          <p>
            The prayers and calendar follow the Orthodox Church, and every Christian is welcome to pray with it. Byzantine Catholics
            (Melkite, Ruthenian, Ukrainian and others) pray these same prayers, though the calendar and some commemorations may differ,
            so follow your parish; in Settings you can choose your Church. For Western Rite Orthodox parishes the app
            includes the Rosary and the Angelus, which Catholics can pray too. Melkite and Byzantine Catholic users can turn on Western
            devotions in Settings, under Calendar.
          </p>
        </Section>

        <Section id="what-it-is-not" title="What it is not">
          <p>
            It is a devotional aid: prayer, Scripture, prompts for life and service, and your own notes. It does not replace your
            priest or spiritual father, pastoral care, the sacraments, or emergency and mental health care. For guidance, confession
            and questions of doctrine or practice, ask your priest; if you are not Orthodox, your pastor or chaplain.
          </p>
          <p>
            The services, prayer book, readings and lives of the saints are the Church&rsquo;s published texts. A few short prayers
            were written for this app. Your notes, names and progress stay on this device.
          </p>
          <p>
            If you may harm yourself or someone else, call emergency services or a crisis line now (988 in the U.S.), or tell a
            trusted leader, chaplain or clinician.
          </p>
          <p className={css.quiet}>
            Nepsis Shield is independent. It is not an official app of the Orthodox Church in America (OCA) and is not endorsed by or
            affiliated with it. &ldquo;Orthodox Church in America&rdquo; and &ldquo;OCA&rdquo; are trademarks of their owners and are
            named only to identify sources. Provided as is, without warranties.
          </p>
        </Section>

        <Section id="who-made-it" title="Who made it">
          <p>
            Made by Empathik, free, with no ads, purchases or accounts. For questions, corrections and privacy requests, write on{" "}
            <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer" className={css.link}>
              the project&rsquo;s GitHub page<span className="sr-only"> (opens in a new tab)</span>
            </a>
            .
          </p>
          <p className={css.pageLinks}>
            <Link to="/release-notes" className={css.pageLink}>What&rsquo;s new in {CURRENT_VERSION}</Link>
            <Link to="/privacy-policy" className={css.pageLink}>Privacy Policy</Link>
            <Link to="/terms" className={css.pageLink}>Terms of Use</Link>
            <Link to="/download" className={css.pageLink}>Install</Link>
          </p>
        </Section>

        <Section id="how-it-is-made" title="How this app is made">
          <p>
            Prayers and Scripture are set in Alegreya, which has Greek and Cyrillic letters, so Greek and Slavonic words sit in the
            same type as the English. Buttons and settings are set in Atkinson Hyperlegible Next, a face drawn for readers with low
            vision. Timers use Barlow Condensed.
          </p>
          <p>
            The historic icons are public-domain works from{" "}
            <a href="https://commons.wikimedia.org" target="_blank" rel="noopener noreferrer" className={css.link}>
              Wikimedia Commons<span className="sr-only"> (opens in a new tab)</span>
            </a>
            . Copies are kept on this site. Today and many tiles show them now. The other tiles show a painting or a gold mark, and
            most saints their initial, until their icons are added.
          </p>
          <p>
            The mark is the round shield the soldier saints George, Demetrius and Theodore carry in their icons, with the three-bar
            eight-pointed cross, its footrest raised toward the penitent thief, and IC XC NIKA, &ldquo;Jesus Christ conquers&rdquo;, as on the prosphora seal. The shield, the tab icons and the prayer
            rope and rosary drawings were made with ElevenLabs image generation.
          </p>
        </Section>

        <details className={css.sources}>
          <summary className={css.sourcesSummary}>
            Where the texts come from
            <span aria-hidden className={css.sourcesToggle}>+</span>
          </summary>
          <ul className={classes("scripture-text", css.sourceList)}>
            <Source name="orthocal.info" href="https://orthocal.info">
              The Church calendar: saints, fasts, tones and the day&rsquo;s readings, New and Old Calendar. The next two weeks are kept
              on your phone, so Today opens with no signal.
            </Source>
            <Source name="Orthodox Church in America" href="https://www.oca.org">
              Links to prayers, articles and the daily readings pages.
            </Source>
            <Source name="bible-api.com and bolls.life" href="https://bolls.life">
              Public Bible libraries that supply the Scripture text for each reading.
            </Source>
            <Source name="Wikimedia Commons" href="https://commons.wikimedia.org">
              The historic icons on Today, on the tiles and beside the saints, public-domain works kept on this site. Each
              is credited with its painter below.
            </Source>
            {(Object.keys(CHURCH_BOOKS) as ChurchBookId[]).map((id) => (
              <li key={id}>
                <span className={css.sourceLink}>{CHURCH_BOOKS[id].title}</span>
                <span className={css.quiet}>
                  , {CHURCH_BOOKS[id].publisher}. Used with permission. {CHURCH_BOOK_USE[id]}
                </span>
              </li>
            ))}
            <li className={css.quiet}>
              New King James Version® copyright © 1982 by Thomas Nelson. Brenton&rsquo;s Septuagint, the KJV, the WEB and the
              Douay-Rheims are in the public domain. Prayers are credited where they appear.
            </li>
          </ul>
        </details>

        <details className={css.sources}>
          <summary className={css.sourcesSummary}>
            Where the pictures come from
            <span aria-hidden className={css.sourcesToggle}>+</span>
          </summary>
          <ul className={css.sourceList}>
            {COMMONS_WORKS.map((credit) => (
              <li key={`${credit.kind}-${credit.slug}`}>
                {credit.url ? (
                  <a href={credit.url} target="_blank" rel="noopener noreferrer" className={classes(css.link, css.sourceLink)}>
                    {credit.title}
                    <span className="sr-only"> (its page on Wikimedia Commons, opens in a new tab)</span>
                  </a>
                ) : (
                  credit.title
                )}
                <span className={css.quiet}>
                  {[credit.iconographer, credit.date, credit.license].filter(Boolean).length
                    ? `. ${[credit.iconographer, credit.date, credit.license].filter(Boolean).join(", ")}.`
                    : "."}
                </span>
              </li>
            ))}
            <li className={css.quiet}>
              Made for Nepsis Shield with ElevenLabs: the gold marks, the frames and dividers, the pictures of a church and a
              library, and the prayer rope and rosary drawings, with the small icon of the Mother of God and the
              two angels on the rosary. Every other icon of Christ, the Mother of God and the saints is a historic work.
            </li>
          </ul>
        </details>

        <p className={classes(css.quiet, css.copyright)}>© {new Date().getFullYear()} {OPERATOR_NAME}</p>
    </>
  );
  // The page draws its own main landmark (RouteShell is told so with pageHasMain); in the shell it skips the page frame.
  if (inShell) {
    return (
      <main id="main-content" className={css.body}>
        {body}
      </main>
    );
  }
  return (
    <div className={css.page}>
      <main id="main-content" className={css.main}>
        {body}
      </main>
    </div>
  );
}
