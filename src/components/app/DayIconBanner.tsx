import { useState } from "react";
import { format } from "date-fns";
import { currentSeason, journeyDay, type ChurchCalendar } from "@/lib/fastingSeasons";
import { dayIcon } from "@/lib/dayIcon";
import { SeasonRibbon } from "@/components/app/SeasonRibbon";
import { ShareCardButton } from "@/components/app/ShareCardButton";
import type { DailyData } from "@/lib/orthocal";
import { clockDate, clockTime, prayerHourName, useNow } from "@/lib/prayerHours";
import { useResponderMode } from "@/lib/responderMode";
import { classes } from "@/lib/classes";
import css from "./DayIconBanner.module.css";

// The top of Today: the day's icon, whole and uncropped, in a thin brass mount, with its credit as the
// caption. Nothing is written on the icon itself, so no word covers a holy face. Under it, left aligned, the feast or
// season in ink behind the season's ribbon, one line of facts for the day, the fast and the tone, then Share.
export function DayIconBanner({
  today,
  calendar,
  saints,
  tone,
  fasting,
  headingLevel = "h1",
  westernSeason,
}: {
  today: Date;
  calendar: ChurchCalendar;
  saints?: string[];
  tone?: number;
  fasting?: DailyData["fasting"];
  /** h2 where the page already has its own h1 (the landing page). */
  headingLevel?: "h1" | "h2";
  /** For Western Rite users: the Western season ("Advent, first week"), said first. */
  westernSeason?: string;
}) {
  const Heading = headingLevel;
  const icon = dayIcon(today, calendar);
  const [failed, setFailed] = useState(false);
  const firstSaint = saints?.find(Boolean);
  const ordinary = icon.title === "Today";
  const active = currentSeason(today, calendar);
  // A named day inside a season (the Sunday of the Forefathers, Palm Sunday) leads the heading; the season and its
  // day move to the line under it. Plain days are titled "Nativity Fast, day 12" and keep the season as the heading.
  const seasonDay = active && icon.title === active.season.name ? journeyDay(active.season, active.index, calendar).title : "";
  const namedDay = active && seasonDay && !seasonDay.startsWith(active.season.name) ? seasonDay : "";
  const heading = namedDay || (ordinary && firstSaint ? firstSaint : ordinary ? format(today, "EEEE, MMMM d") : icon.title);
  const fast = fasting ? fastBadge(fasting) : null;
  // One line of facts under the heading: the date (moved here from the app header), the season's day, and the saint
  // when the heading is a feast. When the heading is already the date, it is not said twice.
  const now = useNow();
  const [role] = useResponderMode();
  const headingIsDate = ordinary && !firstSaint;
  const line = [
    headingIsDate ? clockTime(now, role) : clockDate(now, role, today),
    westernSeason ?? "",
    active
      ? icon.title === active.season.name && !namedDay
        ? `day ${active.index + 1} of ${active.season.length}`
        : `${active.season.name}, day ${active.index + 1} of ${active.season.length}`
      : "",
    !ordinary && firstSaint ? `We remember ${firstSaint}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const words = (
    <>
      {/* The ribbon marks where the year stands, in the season's colour; the name itself is ink, as red means "do". */}
      <Heading className={classes(css.title, headingLevel === "h2" && css.titleSecondary)}>
        <SeasonRibbon className={css.ribbon} />
        <span className={css.titleText}>{heading}</span>
      </Heading>
      {/* The hour of prayer follows the facts on wider screens, as the header used to show it. */}
      <p className={classes(css.line, !line && css.lineEmpty)}>
        {line}
        <span className={css.hour}>{line ? " · " : ""}{prayerHourName(now)}</span>
      </p>
      {fast || tone ? (
        <ul aria-label="At a glance" className={css.glance}>
          {fast ? (
            <li className={classes("meta-label", css.glanceItem)}>
              <span aria-hidden className={classes(css.fastDot, FAST_DOT[fast.kind])} />
              <span className="sr-only">Fasting today: </span>
              {fast.label}
            </li>
          ) : null}
          {tone ? <li className={classes("meta-label", css.glanceItem, css.tone)}>Tone {tone}</li> : null}
        </ul>
      ) : null}
    </>
  );

  const share = (
    <ShareCardButton
      card={{
        context: format(today, "EEEE, MMMM d"),
        text: ordinary && firstSaint ? `Today we remember ${firstSaint}` : icon.title,
        imageUrl: icon.imageUrl,
      }}
      fileName="today.png"
    />
  );

  return (
    <section aria-label="Today's feast or season" className={css.section}>
      {!failed ? (
        <>
          {/* The whole icon at its own proportions, never cropped, in a thin brass mount the size of the icon, like a
              plate in a prayer book. Its credit is the caption, set to the icon's width. */}
          <figure className={css.plate}>
            <img
              src={icon.imageUrl}
              alt={icon.alt}
              width={icon.width}
              height={icon.height}
              decoding="async"
              // A definite height before the file arrives, so the words below do not jump when it loads: 40% of the
              // screen, or less where the phone is too narrow for the icon's proportions.
              style={{ height: `min(40vh, calc((100vw - 2rem) * ${(icon.height / icon.width).toFixed(4)}))` }}
              onError={() => setFailed(true)}
              className={classes("icon-panel", css.icon)}
            />
            <figcaption className={css.caption}>
              <a href={icon.sourceUrl} target="_blank" rel="noopener noreferrer" className={css.credit}>
                Icon: {icon.credit}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </figcaption>
          </figure>
          <div className={css.words}>{words}</div>
          <div className={css.shareAlone}>{share}</div>
        </>
      ) : (
        <>
          <div className={css.wordsAlone}>{words}</div>
          <div className={css.shareAlone}>{share}</div>
        </>
      )}
    </section>
  );
}

// The day's fast in a word, the way the printed Church calendars mark it: crimson for a strict fast, gold when the
// fast is relaxed (wine and oil, fish), green when there is no fast. The label also says it, so the colour is a help only.
type FastKind = "strict" | "relaxed" | "free";
const FAST_DOT: Record<FastKind, string> = { strict: css.fastStrict, relaxed: css.fastRelaxed, free: css.fastFree };

export function fastBadge(fasting: DailyData["fasting"]): { label: string; kind: FastKind } {
  if (!fasting.level) return { label: "No fast today", kind: "free" };
  const exception = fasting.exception?.trim();
  if (exception) {
    if (/meat fast/i.test(exception)) return { label: "Dairy allowed, no meat", kind: "relaxed" };
    if (/fast free|no fast/i.test(exception)) return { label: "No fast today", kind: "free" };
    const allowed = exception.replace(/\s+(are|is)\s+allowed\.?$/i, "").trim();
    const sentence = allowed.charAt(0).toUpperCase() + allowed.slice(1).toLowerCase();
    return { label: `${sentence} allowed`, kind: "relaxed" };
  }
  return { label: "Strict fast", kind: "strict" };
}
