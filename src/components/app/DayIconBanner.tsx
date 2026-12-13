import { useState } from "react";
import { format } from "date-fns";
import { currentSeason, type ChurchCalendar } from "@/lib/fastingSeasons";
import { dayIcon } from "@/lib/dayIcon";
import { SeasonRibbon } from "@/components/app/SeasonRibbon";
import { ShareCardButton } from "@/components/app/ShareCardButton";
import type { DailyData } from "@/lib/orthocal";
import { clockDate, prayerHourName, useNow, usesTwentyFourHourTime } from "@/lib/prayerHours";
import { useResponderMode } from "@/lib/responderMode";

// The top of Today: the day's icon, whole and uncropped, framed like a panel on an iconostasis, with its credit as the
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
  const heading = ordinary && firstSaint ? firstSaint : ordinary ? format(today, "EEEE, MMMM d") : icon.title;

  const active = currentSeason(today, calendar);
  const fast = fasting ? fastBadge(fasting) : null;
  // One line of facts under the heading: the date (moved here from the app header), the season's day, and the saint
  // when the heading is a feast. When the heading is already the date, it is not said twice.
  const now = useNow();
  const [role] = useResponderMode();
  const headingIsDate = ordinary && !firstSaint;
  const line = [
    headingIsDate ? (usesTwentyFourHourTime(role) ? format(now, "HHmm") : "") : clockDate(now, role, today),
    westernSeason ?? "",
    active
      ? icon.title === active.season.name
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
      <Heading className="flex items-start gap-2.5 text-balance text-3xl leading-tight shortphone:text-2xl sm:text-4xl">
        <SeasonRibbon className="mt-[0.3em] h-[0.8em] w-[0.32em] shrink-0 text-season" />
        <span className="min-w-0">{heading}</span>
      </Heading>
      {/* The hour of prayer follows the facts on wider screens, as the header used to show it. */}
      <p className={"mt-1 text-balance text-base text-muted-foreground tabular-nums" + (line ? "" : " hidden sm:block")}>
        {line}
        <span className="hidden sm:inline">{line ? " · " : ""}{prayerHourName(now)}</span>
      </p>
      {fast || tone ? (
        <ul aria-label="At a glance" className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-foreground/75">
          {fast ? (
            <li className="meta-label inline-flex min-h-7 items-center gap-2">
              <span aria-hidden className={"h-2 w-2 rounded-full " + FAST_DOT[fast.kind]} />
              <span className="sr-only">Fasting today: </span>
              {fast.label}
            </li>
          ) : null}
          {tone ? <li className="meta-label inline-flex min-h-7 items-center tabular-nums">Tone {tone}</li> : null}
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
    <section aria-label="Today's feast or season" className="pb-2 pt-1">
      {!failed ? (
        <>
          {/* The whole icon at its own proportions, never cropped, set on a quiet ground the width of the page like a
              panel in a museum case. Its credit is the caption, with Share on the same line. */}
          <figure>
            <div className="flex justify-center bg-muted/60 px-4 py-4">
              <img
                src={icon.imageUrl}
                alt={icon.alt}
                onError={() => setFailed(true)}
                className="icon-panel block h-auto max-h-[40vh] w-auto max-w-full shortphone:max-h-[30vh] sm:max-h-[52vh]"
              />
            </div>
            <figcaption className="mt-1 flex items-center justify-between gap-4 px-1 text-sm text-foreground/75">
              <a href={icon.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 min-w-0 items-center truncate underline underline-offset-2 hover:text-foreground">
                Icon: {icon.credit}
              </a>
              {share}
            </figcaption>
          </figure>
          <div className="mt-3 px-1">{words}</div>
        </>
      ) : (
        <>
          <div className="px-1">{words}</div>
          <div className="mt-1 flex justify-end px-1">{share}</div>
        </>
      )}
    </section>
  );
}

// The day's fast in a word, the way the printed Church calendars mark it: crimson for a strict fast, gold when the
// fast is relaxed (wine and oil, fish), green when there is no fast. The label also says it, so the colour is a help only.
type FastKind = "strict" | "relaxed" | "free";
const FAST_DOT: Record<FastKind, string> = { strict: "bg-destructive", relaxed: "bg-brass", free: "bg-success" };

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
