import { useDailyCalendar } from "@/hooks/useDailyCalendar";
import { format } from "date-fns";
import { DailyContentStatus } from "@/components/app/DailyContentStatus";
import { ExternalLink, Square, Volume2 } from "lucide-react";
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
import { readingText } from "@/lib/orthocal";
import { useNavigate } from "react-router";
import { canReadAloud, startReadAloud, stopReadAloud, useReadAloud } from "@/lib/readAloud";
import { useEffect, useRef, useState } from "react";
import { ShareSelectionButton } from "@/components/app/ShareSelectionButton";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { prefsKey, type ReadPrefs } from "@/lib/bible/reader";
import { markHabitComplete } from "@/lib/dailyHabits";
import { GospelFathers } from "@/components/app/GospelFathers";

// Shaped like the two readings that replace it: a name, the reference, then lines of text. Shown only after a delay.
function ReadingsSkeleton() {
  return (
    <div role="status" className="grid gap-3">
      <span className="sr-only">Loading readings</span>
      {Array.from({ length: 2 }).map((_, index) => (
        <div key={index} className="border-t border-border/60 pt-4">
          <Skeleton className="h-5 w-24 rounded-sm border-0" />
          <Skeleton className="mt-1.5 h-3.5 w-32 rounded-sm border-0" />
          <TextSkeleton lines={4} className="mt-4" />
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
    <div className="border-t border-border/60 pt-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-lg leading-snug">{label}</h3>
          {display ? <p className="text-sm text-muted-foreground">{display}</p> : null}
        </div>
        {text ? <ShareSelectionButton container={textRef} attribution={display || label} context={label} /> : null}
      </div>

      {text ? (
        <p ref={textRef} className="scripture-text mt-3 whitespace-pre-wrap text-foreground" style={{ fontSize: `${size}px` }}>
          {text}
        </p>
      ) : (
        <div className="mt-3 grid gap-2">
          <p className="text-sm text-muted-foreground">
            Text was not included in the calendar feed for this reading.
          </p>
          {onReadInApp ? (
            <Button type="button" variant="outline" className="w-fit" onClick={onReadInApp}>
              Read in app
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
}

export function DailyReadings() {
  const navigate = useNavigate();
  // Up to a week back, for a day that was missed; markHabitComplete only counts today's readings.
  const [offset, setOffset] = useState(0);
  const { today, query: q, retry } = useDailyCalendar(offset);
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
    <Card className="py-5 sm:py-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Epistle & Gospel</h2>
          <div className="mt-1 flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            <span>{offset === 0 ? "Today" : format(today, "EEEE, MMMM d")}</span>
            <Button type="button" variant="ghost" size="sm" className="px-2" disabled={offset <= -7} onClick={() => setOffset((value) => value - 1)}>
              Previous day
            </Button>
            {offset < 0 ? (
              <Button type="button" variant="ghost" size="sm" className="px-2" onClick={() => setOffset(0)}>
                Back to today
              </Button>
            ) : null}
          </div>
        </div>
        {canReadAloud() && q.data ? (
          <Button type="button" variant="outline" size="sm" className="shrink-0" aria-pressed={listening} onClick={listen}>
            {listening ? <Square className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            {listening ? "Stop" : "Listen"}
          </Button>
        ) : null}
      </div>
      {q.data ? (
        <>
          {/* The Gospel's first line opens the page, to carry through the day. */}
          {gospelLine ? (
            <figure className="mt-6">
              <blockquote className="scripture-text text-2xl leading-snug">&ldquo;{gospelLine}&rdquo;</blockquote>
              <figcaption className="meta-label mt-2 text-muted-foreground">{gospel?.short_display ?? gospel?.display}</figcaption>
            </figure>
          ) : null}
          <div role="group" aria-label="Text size" className="mt-4 flex items-center gap-1 text-muted-foreground">
            <span className="mr-1 text-sm">Text size</span>
            <Button type="button" variant="ghost" size="icon" className="font-display text-sm" aria-label="Smaller text" disabled={size <= MIN_SIZE} onClick={() => change(-1)}>
              A
            </Button>
            <Button type="button" variant="ghost" size="icon" className="font-display text-xl" aria-label="Larger text" disabled={size >= MAX_SIZE} onClick={() => change(1)}>
              A
            </Button>
          </div>
        </>
      ) : null}

      <Separator className="my-4" />
      <DailyContentStatus date={today} data={q.data} failed={q.isError} refreshing={q.isFetching} onRetry={retry} />

      {q.isLoading ? (
        showSkeleton ? <ReadingsSkeleton /> : null
      ) : q.data ? (
        <div className="grid gap-3">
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
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="others">
                <AccordionTrigger className="text-left">Other readings ({others.length})</AccordionTrigger>
                <AccordionContent>
                  <div className="divide-y divide-border">
                    {others.map((r, idx) => {
                      const disp = r.display ?? r.short_display ?? r.description;
                      const t = readingText(r, Number.POSITIVE_INFINITY);
                      return (
                        <div key={idx} className="py-3 first:pt-0">
                          <p className="text-sm font-semibold leading-snug">{disp ?? "Reading"}</p>
                          {t ? (
                            <p className="mt-2 whitespace-pre-wrap text-sm text-foreground">{t}</p>
                          ) : disp ? (
                            <Button type="button" variant="outline" size="sm" className="mt-2 w-fit" onClick={() => openRef(disp)}>
                              Read in app
                            </Button>
                          ) : (
                            <p className="mt-2 text-sm text-muted-foreground">Open the OCA page for the full reading.</p>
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
            className="inline-flex min-h-11 items-center gap-1.5 self-start text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            The full readings on oca.org <ExternalLink aria-hidden className="h-3.5 w-3.5" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      ) : null}
    </Card>
  );
}
