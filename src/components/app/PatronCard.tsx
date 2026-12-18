import { useEffect, useState } from "react";
import { Link } from "react-router";
import { format } from "date-fns";
import { ChevronRight, ExternalLink } from "@/components/icons";
import { tileArt } from "@/components/app/SectionLauncher";
import { useSettings } from "@/hooks/useSettings";
import { classes } from "@/lib/classes";
import { librarySaintFor } from "@/lib/localSaintSearch";
import { nextNameDay, type PatronSaint } from "@/lib/nameDay";
import { patronArt, saintInitial } from "@/lib/patronArt";
import { saintIcon } from "@/lib/tilePictures";
import { getPatronSaint, PATRON_SAINT_CHANGED_EVENT } from "@/lib/patronSaint";
import { ocaSaintSearchUrl } from "@/lib/patronSaints";
import css from "./PatronCard.module.css";

/**
 * A saint's round mark: the saint's own icon from Commons when the app keeps one (public/icons/saints, by slug), else
 * one of the app's icons that shows the saint, otherwise a plate in gold on wine with the first letter of the saint's
 * name. Always decorative; the saint's name is written beside it.
 */
export function SaintPlate({ name, slug, size = "md" }: { name: string; slug?: string; size?: "md" | "lg" }) {
  const key = patronArt(name);
  const art = saintIcon(slug) ?? (key ? tileArt(key) : undefined);
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [art]);
  if (art && !failed) {
    return (
      <img
        src={art}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={classes(css.plate, css.art, size === "lg" && css.lg)}
      />
    );
  }
  return (
    <span className={classes(css.plate, css.letter, size === "lg" && css.lg)} aria-hidden>
      {saintInitial(name)}
    </span>
  );
}

function usePatron() {
  const [patron, setPatron] = useState<PatronSaint | null>(() => getPatronSaint() ?? null);
  useEffect(() => {
    const refresh = () => setPatron(getPatronSaint() ?? null);
    window.addEventListener(PATRON_SAINT_CHANGED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(PATRON_SAINT_CHANGED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return patron;
}

/**
 * The saint whose name you bear, as one link: the saint's page here when the app has one, otherwise the life on the
 * OCA's website. Before a patron is chosen, one line that opens the place to choose (Settings).
 * `hideWhenEmpty` leaves the card out entirely until a patron is chosen.
 */
export function PatronCard({ hideWhenEmpty = false, className }: { hideWhenEmpty?: boolean; className?: string }) {
  const patron = usePatron();
  const { settings } = useSettings();

  if (!patron) {
    if (hideWhenEmpty) return null;
    return (
      <p className={classes(css.empty, className)}>
        <Link to="/settings#patron-saint" className={css.emptyLink}>
          Choose your patron saint
          <ChevronRight className={css.chevron} />
        </Link>
      </p>
    );
  }

  const saint = librarySaintFor(patron.name);
  const feast = format(nextNameDay(patron, new Date(), settings.calendarMode), "MMMM d");
  const body = (
    <>
      <SaintPlate name={patron.name} slug={saint?.slug} size="lg" />
      <span className={css.text}>
        <span className={classes("meta-label", css.label)}>Your patron saint</span>
        <span className={css.name}>{patron.name}</span>
        <span className={css.feast}>Name day {feast}</span>
      </span>
    </>
  );

  if (saint?.slug) {
    return (
      <Link to={`/saints/${saint.slug}`} className={classes(css.card, className)}>
        {body}
        <ChevronRight className={css.chevron} />
      </Link>
    );
  }
  return (
    <a href={ocaSaintSearchUrl(saint?.search ?? patron.name)} target="_blank" rel="noopener noreferrer" className={classes(css.card, className)}>
      {body}
      <ExternalLink className={css.chevron} />
      <span className="sr-only"> (the life on oca.org, opens in a new tab)</span>
    </a>
  );
}
