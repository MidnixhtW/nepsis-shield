import { useState, type CSSProperties } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import type { ChurchCalendar } from "@/lib/fastingSeasons";
import { dayIcon, todayHeading } from "@/lib/dayIcon";
import { SeasonRibbon } from "@/components/app/SeasonRibbon";
import { Share } from "@/components/icons";
import { shareCard, type ShareCardInput } from "@/lib/shareCard";
import type { DailyData } from "@/lib/orthocal";
import { clockDate, clockTime, prayerHourName, useNow } from "@/lib/prayerHours";
import { useResponderMode } from "@/lib/responderMode";
import { classes } from "@/lib/classes";
import css from "./DayIconBanner.module.css";

// The top of Today: the day's icon, whole and uncropped, in a thin brass mount, with its credit as the
// caption. Nothing is written on the icon itself, so no word covers a holy face. Under it, left aligned, the feast or
// season in ink behind the season's ribbon, one line of facts for the day ending in a small Share button, then the fast
// and the tone.
export function DayIconBanner({
  today,
  calendar,
  saints,
  tone,
  fasting,
  headingLevel = "h1",
  westernSeason,
  compact = false,
  seasonShown = false,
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
  /** On Today, under the featured cards that already show the icons and their credits: the words only, smaller. */
  compact?: boolean;
  /** The featured fast card above already names the fast and its week, so the block does not say them again. */
  seasonShown?: boolean;
}) {
  const Heading = headingLevel;
  const icon = dayIcon(today, calendar);
  const [failed, setFailed] = useState(false);
  const firstSaint = saints?.find(Boolean);
  // The heading names the day from the season's journey first (Lazarus Saturday, Thomas Sunday, the Procession of the
  // Cross), then a feast, then the season. The icon only gives the image.
  const fromCalendar = todayHeading(today, calendar);
  // When the fast card above names the season, the block names the day instead (its saint, or the date), and leaves
  // out the week, which the card shows.
  const named = seasonShown
    ? fromCalendar.source === "season"
      ? { heading: "", source: "ordinary" as const, time: "" }
      : { ...fromCalendar, time: "" }
    : fromCalendar;
  const ordinary = named.source === "ordinary";
  const heading = named.heading || (firstSaint ? firstSaint : format(today, "EEEE, MMMM d"));
  const fast = fasting ? fastBadge(fasting) : null;
  // One line of facts under the heading: the date (moved here from the app header), where the season stands, said the
  // Church's way ("Nativity Fast, fifth week"), and the saint when the heading is a feast. When the heading is already
  // the date, it is not said twice.
  const now = useNow();
  const [role] = useResponderMode();
  const headingIsDate = ordinary && !firstSaint;
  const line = [
    headingIsDate ? clockTime(now, role) : clockDate(now, role, today),
    named.time,
    westernSeason ?? "",
    !ordinary && firstSaint ? `We remember ${firstSaint}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const words = (
    <>
      {/* The ribbon marks where the year stands, in the season's colour; the name itself is ink, as red means "do". */}
      <Heading className={classes(css.title, headingLevel === "h2" && css.titleSecondary, compact && css.titleCompact)}>
        <SeasonRibbon className={css.ribbon} />
        <span className={css.titleText}>{heading}</span>
      </Heading>
      {/* The hour of prayer follows the facts on wider screens, as the header used to show it. */}
      <div className={css.lineRow}>
        <p className={classes(css.line, !line && css.lineEmpty)}>
          {line}
          <span className={css.hour}>{line ? " · " : ""}{prayerHourName(now)}</span>
        </p>
        <ShareDayButton
          card={{
            context: format(today, "EEEE, MMMM d"),
            text: ordinary && firstSaint ? `Today we remember ${firstSaint}` : heading,
            imageUrl: icon.imageUrl,
          }}
        />
      </div>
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

  if (compact) {
    return (
      // Each featured card above carries its own icon's credit, so the words here have none.
      <section aria-label="Today's feast or season" className={classes(css.section, css.compact)}>
        {words}
      </section>
    );
  }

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
              // Usually the largest thing on the first screen, so the browser fetches it before other images.
              fetchPriority="high"
              // A definite height before the file arrives, so the words below do not jump when it loads. The stylesheet
              // caps it to part of the screen, or less where the phone is too narrow for the icon's proportions.
              style={{ "--icon-ratio": (icon.height / icon.width).toFixed(4) } as CSSProperties}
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
        </>
      ) : (
        <div>{words}</div>
      )}
    </section>
  );
}

// Share makes a story-sized image of the day and opens the share sheet. It is a small icon at the end of the date line,
// with a full tap area, so it does not stand above Begin.
function ShareDayButton({ card }: { card: ShareCardInput }) {
  const [busy, setBusy] = useState(false);
  async function share() {
    setBusy(true);
    try {
      const result = await shareCard(card, "today.png");
      if (result === "saved") toast.success("Image saved.");
    } catch (error) {
      if ((error as Error)?.name !== "AbortError") toast.error("Couldn't make the image on this device.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => void share()}
      aria-label={busy ? "Making image" : "Share today"}
      className={css.share}
    >
      <Share className={css.shareIcon} />
    </button>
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
