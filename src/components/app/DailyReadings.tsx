import { useDailyCalendar } from "@/hooks/useDailyCalendar";
import { format } from "date-fns";
import { DailyContentStatus } from "@/components/app/DailyContentStatus";
import { ExternalLink, Stop, Volume } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TextSkeleton } from "@/components/app/TextSkeleton";
import { useDelayed } from "@/hooks/useDelayed";
import { readingText, type OrthocalReading } from "@/lib/orthocal";
import { ShareCardButton } from "@/components/app/ShareCardButton";
import { useNavigate } from "react-router";
import { canReadAloud, startReadAloud, stopReadAloud, useReadAloud } from "@/lib/readAloud";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ShareSelectionButton } from "@/components/app/ShareSelectionButton";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { prefsKey, type ReadPrefs } from "@/lib/bible/reader";
import { markHabitComplete } from "@/lib/dailyHabits";
import { GospelFathers } from "@/components/app/GospelFathers";
import { classes } from "@/lib/classes";
import { getTradition, isEasternCatholic } from "@/lib/tradition";
import css from "./DailyReadings.module.css";

// Shaped like the readings that replace it: a heading, the reference, then lines of text. Shown only after a delay,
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
// With nothing saved, the readings open a step larger than the Bible reader's 16px: this page is read straight through.
const DEFAULT_SIZE = 19;

function useScriptureSize() {
  const [size, setSize] = useState(() => {
    const saved = getStoredItem<ReadPrefs>(prefsKey())?.fontSize;
    return saved ? Math.max(MIN_SIZE, Math.min(MAX_SIZE, saved)) : DEFAULT_SIZE;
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

/**
 * The reading's verses in the paragraphs the calendar marks, so a long reading sets like a page of a book. The words
 * are the feed's own, only grouped.
 */
function readingParagraphs(reading?: OrthocalReading) {
  const paragraphs: string[][] = [];
  for (const passage of reading?.passage ?? []) {
    const content = passage.content?.replace(/\s+/g, " ").trim();
    if (!content) continue;
    if (!paragraphs.length || passage.paragraph_start) paragraphs.push([]);
    paragraphs[paragraphs.length - 1].push(content);
  }
  return paragraphs.map((verses) => verses.join(" "));
}

function Reading({
  label,
  reading,
  onReadInApp,
  size,
  tools,
  children,
}: {
  label: string;
  reading?: OrthocalReading;
  onReadInApp?: () => void;
  size: number;
  /** Quiet actions for this reading, set beside its Share button. */
  tools?: ReactNode;
  /** Anything that belongs under the reading, such as the Fathers on the Gospel. */
  children?: ReactNode;
}) {
  const textRef = useRef<HTMLDivElement>(null);
  const headingId = useId();
  const display = reading?.display ?? reading?.short_display;
  const paragraphs = readingParagraphs(reading);
  return (
    <section aria-labelledby={headingId} className={css.reading}>
      <h3 id={headingId} className={css.readingTitle}>{label}</h3>
      {display ? <p className={css.reference}>{display}</p> : null}

      {paragraphs.length ? (
        <>
          <div ref={textRef} className={classes("scripture-text", css.text)} style={{ fontSize: `${size}px` }}>
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
          <div className={css.tools}>
            <ShareSelectionButton container={textRef} attribution={display || label} context={label} />
            {tools}
          </div>
        </>
      ) : (
        <div className={css.missing}>
          <p className={css.muted}>
            Text was not included in the calendar feed for this reading.
          </p>
          {onReadInApp && display ? (
            <Button type="button" variant="outline" className={css.fit} onClick={onReadInApp}>
              Read in app
            </Button>
          ) : null}
          {tools ? <div className={css.tools}>{tools}</div> : null}
        </div>
      )}
      {children}
    </section>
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
  const titleId = useId();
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

  // The Gospel's first sentence, for the shared verse card.
  const gospelLine = q.data ? (readingText(q.data.readings.gospel, 400).match(/^.*?[.;:!?](\s|$)/)?.[0] ?? readingText(q.data.readings.gospel, 140)).trim() : "";

  const epistle = q.data?.readings.epistle;
  const gospel = q.data?.readings.gospel;
  const others = q.data?.readings.others ?? [];
  const epistleRef = epistle?.display ?? epistle?.short_display;
  const gospelRef = gospel?.display ?? gospel?.short_display;

  // The day's name heads the page: the calendar's own name for it when it has one, otherwise the date.
  const date = format(today, "EEEE, MMMM d");
  const dayName = q.data?.title || date;
  const dayLine = q.data?.title ? (offset === 0 ? `Today, ${date}` : date) : offset === 0 ? "Today" : "";

  return (
    <article aria-labelledby={titleId} className={css.page}>
      <header className={css.head}>
        <h2 id={titleId} className={css.dayName}>{dayName}</h2>
        <span aria-hidden="true" className={css.rule} />
        <div className={css.day}>
          {dayLine ? <span className={css.dayValue}>{dayLine}</span> : null}
          <Button type="button" variant="ghost" size="sm" className={css.dayButton} disabled={offset <= -7} onClick={() => setOffset((value) => value - 1)}>
            Previous day
          </Button>
          {offset < 0 ? (
            <Button type="button" variant="ghost" size="sm" className={css.dayButton} onClick={() => setOffset(0)}>
              Back to today
            </Button>
          ) : null}
        </div>
        {q.data ? (
          <div className={css.pageTools}>
            {canReadAloud() ? (
              <Button type="button" variant="ghost" size="sm" aria-pressed={listening} onClick={listen}>
                {listening ? <Stop /> : <Volume />}
                {listening ? "Stop" : "Listen"}
              </Button>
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
          </div>
        ) : null}
      </header>

      <DailyContentStatus date={today} data={q.data} failed={q.isError} refreshing={q.isFetching} onRetry={retry} />

      {q.isLoading ? (
        showSkeleton ? <ReadingsSkeleton date={today} /> : null
      ) : q.data ? (
        <div className={css.readings}>
          {epistle ? <Reading label="Epistle" reading={epistle} size={size} onReadInApp={() => openRef(epistleRef)} /> : null}
          {gospel ? (
            <Reading
              label="Gospel"
              reading={gospel}
              size={size}
              onReadInApp={() => openRef(gospelRef)}
              tools={
                // A card of the day's verse, or of the reference alone when the calendar gave no text for it.
                offset === 0 && (gospelLine || gospelRef) ? (
                  <ShareCardButton
                    variant="ghost"
                    label={gospelLine ? "Share this verse" : "Share the reading"}
                    fileName="todays-gospel.png"
                    card={
                      gospelLine
                        ? { context: "Today's Gospel", text: gospelLine, attribution: verseReference(gospel, gospelLine) ?? gospelRef }
                        : { context: "Today's Gospel", text: gospelRef ?? "" }
                    }
                  />
                ) : null
              }
            >
              <div className={css.fathers}>
                <GospelFathers reading={gospel} />
              </div>
            </Reading>
          ) : null}

          {/* The day's other readings (Matins, a saint, a feast) follow on the same page, each under its own name. */}
          {others.map((other, index) => {
            const display = other.display ?? other.short_display;
            return (
              <Reading
                key={index}
                label={other.source?.trim() || other.description?.trim() || "Reading"}
                reading={other}
                size={size}
                onReadInApp={display ? () => openRef(display) : undefined}
              />
            );
          })}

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
    </article>
  );
}
