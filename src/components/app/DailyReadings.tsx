import { useDailyCalendar } from "@/hooks/useDailyCalendar";
import { format } from "date-fns";
import { DailyContentStatus } from "@/components/app/DailyContentStatus";
import { ExternalLink, Stop, Volume } from "@/components/icons";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { TextSkeleton } from "@/components/app/TextSkeleton";
import { useDelayed } from "@/hooks/useDelayed";
import { readingText, type OrthocalReading } from "@/lib/orthocal";
import { ShareCardButton } from "@/components/app/ShareCardButton";
import { useNavigate } from "react-router";
import { canReadAloud, startReadAloud, stopReadAloud, useReadAloud } from "@/lib/readAloud";
import { useEffect, useRef, useState } from "react";
import { ShareSelectionButton } from "@/components/app/ShareSelectionButton";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { prefsKey, type ReadPrefs } from "@/lib/bible/reader";
import { markHabitComplete } from "@/lib/dailyHabits";
import { GospelFathers } from "@/components/app/GospelFathers";
import { classes } from "@/lib/classes";
import { getTradition, isEasternCatholic } from "@/lib/tradition";
import css from "./DailyReadings.module.css";

// Shaped like the two readings that replace it: a name, the reference, then lines of text. Shown only after a delay,
// under a line that says which day is loading.
function ReadingsSkeleton({ date }: { date: Date }) {
  return (
    <div role="status" className={css.skeleton}>
      <p className={css.loadingLine}>Loading the Epistle and Gospel for {format(date, "EEEE, MMMM d")}&hellip;</p>
      {Array.from({ length: 2 }).map((_, index) => (
        <div key={index} className={css.reading}>
          <Skeleton className={css.skeletonName} />
          <Skeleton className={css.skeletonRef} />
          <TextSkeleton lines={4} className={css.skeletonText} />
        </div>
      ))}
    </div>
  );
}

// One text size for Scripture: the same saved preference as the Bible reader, so a change here carries over there.
const MIN_SIZE = 14;
const MAX_SIZE = 22;

function useScriptureSize() {
  const [size, setSize] = useState(() => {
    const saved = getStoredItem<ReadPrefs>(prefsKey())?.fontSize;
    return saved ? Math.max(MIN_SIZE, Math.min(MAX_SIZE, saved)) : 17;
  });
  function change(step: number) {
    setSize((current) => {
      const next = Math.max(MIN_SIZE, Math.min(MAX_SIZE, current + step));
      const saved = getStoredItem<ReadPrefs>(prefsKey());
      setStoredItem(prefsKey(), { lineWidth: saved?.lineWidth ?? "normal", fontSize: next }, { ttlMs: 1000 * 60 * 60 * 24 * 365 });
      return next;
    });
  }
  return { size, change };
}

function ReadingCard({
  label,
  display,
  text,
  onReadInApp,
  size,
}: {
  label: string;
  display?: string;
  text: string;
  onReadInApp?: () => void;
  size: number;
}) {
  const textRef = useRef<HTMLParagraphElement>(null);
  return (
    <div className={css.reading}>
      <div className={css.readingHeader}>
        <div className={css.readingName}>
          <h3 className={css.readingTitle}>{label}</h3>
          {display ? <p className={css.reference}>{display}</p> : null}
        </div>
        {text ? <ShareSelectionButton container={textRef} attribution={display || label} context={label} /> : null}
      </div>

      {text ? (
        <p ref={textRef} className={classes("scripture-text", css.text)} style={{ fontSize: `${size}px` }}>
          {text}
        </p>
      ) : (
        <div className={css.missing}>
          <p className={css.muted}>
            Text was not included in the calendar feed for this reading.
          </p>
          {onReadInApp ? (
            <Button type="button" variant="outline" className={css.fit} onClick={onReadInApp}>
              Read in app
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
}

/**
 * The exact verses a quoted opening sentence covers, as "Luke 13:10-11", from the reading's own verse numbers. The
 * book's name comes from the reading's reference ("Luke 13.10-17"). Undefined when the feed gave no verse numbers.
 */
function verseReference(reading: OrthocalReading | undefined, sentence: string) {
  const passages = (reading?.passage ?? []).filter((p) => p.content && p.chapter && p.verse);
  if (!passages.length || !sentence) return undefined;
  let length = 0;
  let last = passages[0];
  for (const passage of passages) {
    last = passage;
    length += passage.content!.replace(/\s+/g, " ").trim().length + 1;
    if (length >= sentence.length) break;
  }
  const first = passages[0];
  const book = (reading?.display ?? reading?.short_display ?? "").replace(/\s*\d+[.:].*$/, "").trim() || first.book;
  if (!book) return undefined;
  const end = last.chapter === first.chapter ? (last.verse === first.verse ? "" : `-${last.verse}`) : `-${last.chapter}:${last.verse}`;
  return `${book} ${first.chapter}:${first.verse}${end}`;
}

export function DailyReadings() {
  const navigate = useNavigate();
  // Up to a week back, for a day that was missed; markHabitComplete only counts today's readings.
  const [offset, setOffset] = useState(0);
  const { today, settings, query: q, retry } = useDailyCalendar(offset);
  // The readings come from the Orthodox Church in America's calendar. The app has no eparchy calendar to offer, so for
  // Melkite, Ruthenian and Ukrainian Catholics the link says plainly whose calendar it is.
  const easternCatholic = isEasternCatholic(getTradition(settings));
  // Placeholders only for a slow first load: cached days render at once, and a quick fetch shows nothing in between.
  const showSkeleton = useDelayed(q.isLoading);
  // Opening today's readings fills the Readings step of the day on Today.
  const loaded = !!q.data;
  useEffect(() => {
    if (loaded && offset === 0) markHabitComplete("reading");
  }, [loaded, offset]);
  const reading = useReadAloud();
  const { size, change } = useScriptureSize();
  const listenTitle = "Today's Epistle and Gospel";
  const listening = reading.title === listenTitle;

  function listen() {
    if (listening) {
      stopReadAloud();
      return;
    }
    if (!q.data) return;
    const texts = [q.data.readings.epistle, q.data.readings.gospel].flatMap((item) => {
      const text = readingText(item, Number.POSITIVE_INFINITY);
      const name = item?.display ?? item?.short_display;
      return text ? [name ? `${name}.` : "", text] : [];
    });
    startReadAloud(listenTitle, texts);
  }

  function openRef(ref?: string) {
    if (!ref) return;
    navigate(`/read?read=bible&ref=${encodeURIComponent(ref)}`);
  }

  // The Gospel's first sentence, for the line at the top of the page.
  const gospelLine = q.data ? (readingText(q.data.readings.gospel, 400).match(/^.*?[.;:!?](\s|$)/)?.[0] ?? readingText(q.data.readings.gospel, 140)).trim() : "";

  const epistle = q.data?.readings.epistle;
  const gospel = q.data?.readings.gospel;
  const others = q.data?.readings.others ?? [];
  const epistleRef = epistle?.display ?? epistle?.short_display;
  const gospelRef = gospel?.display ?? gospel?.short_display;

  return (
    <Card className={css.card}>
      <div className={css.top}>
        <div>
          <h2 className={css.title}>Epistle & Gospel</h2>
          <div className={css.day}>
            <span>{offset === 0 ? "Today" : format(today, "EEEE, MMMM d")}</span>
            <Button type="button" variant="ghost" size="sm" className={css.dayButton} disabled={offset <= -7} onClick={() => setOffset((value) => value - 1)}>
              Previous day
            </Button>
            {offset < 0 ? (
              <Button type="button" variant="ghost" size="sm" className={css.dayButton} onClick={() => setOffset(0)}>
                Back to today
              </Button>
            ) : null}
          </div>
        </div>
        {canReadAloud() && q.data ? (
          <Button type="button" variant="outline" size="sm" className={css.listen} aria-pressed={listening} onClick={listen}>
            {listening ? <Stop /> : <Volume />}
            {listening ? "Stop" : "Listen"}
          </Button>
        ) : null}
      </div>
      {q.data ? (
        <>
          {/* The Gospel's first line opens the page, to carry through the day. */}
          {gospelLine ? (
            <figure className={css.gospelLine}>
              <blockquote className={classes("scripture-text", css.gospelQuote)}>&ldquo;{gospelLine}&rdquo;</blockquote>
              <figcaption className={classes("meta-label", css.gospelRef)}>{gospel?.short_display ?? gospel?.display}</figcaption>
            </figure>
          ) : null}
          {/* A card of the day's verse, or of the reference alone when the calendar gave no text for it. */}
          {offset === 0 && (gospelLine || gospelRef) ? (
            <div className={css.shareVerse}>
              <ShareCardButton
                label={gospelLine ? "Share this verse" : "Share the reading"}
                fileName="todays-gospel.png"
                card={
                  gospelLine
                    ? { context: "Today's Gospel", text: gospelLine, attribution: verseReference(gospel, gospelLine) ?? gospelRef }
                    : { context: "Today's Gospel", text: gospelRef ?? "" }
                }
              />
            </div>
          ) : null}
          <div role="group" aria-label="Text size" className={css.size}>
            <span className={css.sizeLabel}>Text size</span>
            <Button type="button" variant="ghost" size="icon" className={css.sizeSmaller} aria-label="Smaller text" disabled={size <= MIN_SIZE} onClick={() => change(-1)}>
              A
            </Button>
            <Button type="button" variant="ghost" size="icon" className={css.sizeLarger} aria-label="Larger text" disabled={size >= MAX_SIZE} onClick={() => change(1)}>
              A
            </Button>
          </div>
        </>
      ) : null}

      <Separator className={css.separator} />
      <DailyContentStatus date={today} data={q.data} failed={q.isError} refreshing={q.isFetching} onRetry={retry} />

      {q.isLoading ? (
        showSkeleton ? <ReadingsSkeleton date={today} /> : null
      ) : q.data ? (
        <div className={css.readings}>
          <ReadingCard
            label="Epistle"
            display={epistleRef}
            text={readingText(epistle, Number.POSITIVE_INFINITY)}
            size={size}
            onReadInApp={() => openRef(epistleRef)}
          />
          <ReadingCard
            label="Gospel"
            display={gospelRef}
            text={readingText(gospel, Number.POSITIVE_INFINITY)}
            size={size}
            onReadInApp={() => openRef(gospelRef)}
          />

          <GospelFathers reading={gospel} />

          {others.length ? (
            <Accordion type="single" collapsible className={css.others}>
              <AccordionItem value="others">
                <AccordionTrigger className={css.othersTrigger}>Other readings ({others.length})</AccordionTrigger>
                <AccordionContent>
                  <div className={css.otherList}>
                    {others.map((r, idx) => {
                      const disp = r.display ?? r.short_display ?? r.description;
                      const t = readingText(r, Number.POSITIVE_INFINITY);
                      return (
                        <div key={idx} className={css.other}>
                          <p className={css.otherName}>{disp ?? "Reading"}</p>
                          {t ? (
                            <p className={css.otherText}>{t}</p>
                          ) : disp ? (
                            <Button type="button" variant="outline" size="sm" className={css.otherButton} onClick={() => openRef(disp)}>
                              Read in app
                            </Button>
                          ) : (
                            <p className={css.otherMissing}>Open the OCA page for the full reading.</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          ) : null}

          <a
            href={q.data.sources.ocaDailyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={css.oca}
          >
            {easternCatholic ? "The full readings on oca.org (an Orthodox calendar; your eparchy's may differ)" : "The full readings on oca.org"} <ExternalLink />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      ) : null}
    </Card>
  );
}
