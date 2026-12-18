import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ReaderFontSizeSlider } from "@/components/app/ReaderFontSizeSlider";
import { ListenButton } from "@/components/app/ListenButton";
import { CHURCH_BOOKS } from "@/content/churchBooks/types";
import type { Psalm } from "@/content/churchBooks/standrewPsalter";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { clipUrl, useReader } from "@/lib/narration";
import { spokenText } from "@/lib/narrationText";
import { loadPsalter, psalmTitle, psalterDay, psalterOffices, type PsalterOffice, type PsalterReading } from "@/lib/psalter";
import { classes } from "@/lib/classes";
import { useSettings } from "@/hooks/useSettings";
import reader from "./ServicesLibrary.module.css";
import css from "./PsalterReader.module.css";

// The same text size as the services reader, so a person sets it once.
const FONT_KEY = "services:font-size";
const CREDIT = CHURCH_BOOKS["st-andrew-1996"].credit;

function readFontSize() {
  const stored = getStoredItem<number>(FONT_KEY);
  return typeof stored === "number" && stored >= 14 && stored <= 22 ? stored : 17;
}

function link(params: Record<string, string>) {
  return `/pray?${new URLSearchParams({ tab: "psalter", ...params }).toString()}`;
}

// The Psalter of the Saint Andrew Service Book, for those who pray the Western Rite: the psalms by the thirty days of
// the month, morning and evening, one psalm or one day at a time. The text loads when the Psalter is opened.
export function PsalterReader() {
  const { settings } = useSettings();
  if (!settings.westernRite) {
    return (
      <Card className={reader.introCard}>
        <p className={css.body}>
          This Psalter belongs to the Western Rite prayers. Choose the Western Rite in <Link to="/settings">Settings</Link> to read it.
        </p>
      </Card>
    );
  }
  return <WesternPsalter />;
}

function WesternPsalter() {
  const [params] = useSearchParams();
  const [psalms, setPsalms] = useState<Psalm[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = true;
    loadPsalter().then(
      (loaded) => current && setPsalms(loaded),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, []);
  const offices = useMemo(() => (psalms ? psalterOffices(psalms) : []), [psalms]);

  useEffect(() => window.scrollTo({ top: 0 }), [params]);

  if (failed) return <p className={reader.status}>The Psalter did not open. It needs a signal the first time.</p>;
  if (!psalms) return <p className={reader.status} role="status">Opening the Psalter…</p>;

  const number = Number(params.get("psalm"));
  const psalm = psalms.find((item) => item.number === number);
  if (psalm) {
    return <PsalterText title={psalmTitle(psalm)} readings={[{ psalm, from: 1, to: psalm.verses.at(-1)?.n ?? 1 }]} />;
  }
  const day = Number(params.get("day"));
  if (day >= 1 && day <= 30) {
    const dayOffices = offices.slice((day - 1) * 2, day * 2);
    return <PsalterText title={dayOffices[0]?.section.split(".")[0] ?? `Day ${day}`} offices={dayOffices} />;
  }
  return <PsalterList offices={offices} />;
}

function PsalterList({ offices }: { offices: PsalterOffice[] }) {
  const today = psalterDay(new Date());
  return (
    <div className={reader.stack}>
      <Card className={reader.introCard}>
        <p className={css.body}>
          The psalms are read through each month, some at Morning Prayer and some at Evening Prayer, as the day of the
          month directs.
        </p>
        <Button asChild className={css.today}>
          <Link to={link({ day: String(today) })}>Today&rsquo;s psalms</Link>
        </Button>
      </Card>
      <Card className={reader.textCard}>
        <Accordion type="multiple" className={css.offices}>
          {offices.map((office) => (
            <AccordionItem key={office.section} value={office.section}>
              <AccordionTrigger className={css.officeTrigger}>{office.section}</AccordionTrigger>
              <AccordionContent>
                <ul className={css.psalms}>
                  {office.readings.map((reading) => (
                    <li key={`${reading.psalm.number}-${reading.from}`}>
                      <Link to={link({ psalm: String(reading.psalm.number) })} className={css.psalmRow}>
                        <span className={css.psalmNumber}>{psalmTitle(reading.psalm)}</span>
                        <span className={css.incipit}>{reading.heading ?? reading.psalm.incipit}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Card>
      <p className={reader.source}>Text: {CREDIT}</p>
    </div>
  );
}

function PsalterText({ title, readings, offices }: { title: string; readings?: PsalterReading[]; offices?: PsalterOffice[] }) {
  const [fontSize, setFontSize] = useState(readFontSize);
  const [voice] = useReader();
  const groups = offices ?? [{ section: "", readings: readings ?? [] }];
  // One part per psalm, and per printed part of Psalm 119, so no recording runs too long.
  const narration = useMemo(
    () =>
      groups.flatMap((group) =>
        group.readings.flatMap((reading) =>
          readingParts(reading).map((part, index) => {
            const lines = [...(index === 0 ? [`${psalmTitle(reading.psalm)}.`] : []), ...part.verses.map((verse) => verse.text)];
            return { text: spokenText(lines), audio: clipUrl(voice, lines) };
          }),
        ),
      ),
    [groups, voice],
  );

  function changeFont(next: number) {
    setFontSize(next);
    setStoredItem(FONT_KEY, next);
  }

  return (
    <article className={reader.stack} aria-labelledby="psalter-title">
      <div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/pray?tab=psalter">All psalms</Link>
        </Button>
      </div>
      <Card className={reader.introCard}>
        <h2 id="psalter-title" className={reader.readerTitle}>{title}</h2>
        {readings?.[0]?.psalm.incipit ? <p className={reader.readerWhen}>{readings[0].psalm.incipit}</p> : null}
        <div className={reader.readerControls}>
          <span />
          <div className={reader.control}>
            Text size
            <ReaderFontSizeSlider value={fontSize} onChange={changeFont} label="Psalter text size" />
          </div>
        </div>
        <ListenButton name={title} parts={narration} className={reader.readAloud} />
      </Card>
      <Card className={reader.textCard}>
        <div className={reader.text} style={{ fontSize }}>
          {groups.map((group) => (
            <section key={group.section || "psalm"} className={css.office} aria-label={group.section || undefined}>
              {group.section ? <h3 className={reader.partHeading}>{group.section}</h3> : null}
              {group.readings.map((reading) => (
                <PsalmVerses key={`${reading.psalm.number}-${reading.from}`} reading={reading} named={!!offices} />
              ))}
            </section>
          ))}
        </div>
      </Card>
      <p className={reader.source}>Text: {CREDIT}</p>
    </article>
  );
}

/** A reading split at the printed parts of Psalm 119, each with its heading. */
function readingParts({ psalm, from, to }: PsalterReading) {
  const verses = psalm.verses.filter((verse) => verse.n >= from && verse.n <= to);
  const parts = psalm.parts ?? [];
  if (!parts.length) return [{ heading: undefined as string | undefined, verses }];
  return parts
    .map((part, index) => ({
      heading: part.heading as string | undefined,
      verses: verses.filter((verse) => verse.n >= part.startVerse && verse.n < (parts[index + 1]?.startVerse ?? Infinity)),
    }))
    .filter((part) => part.verses.length);
}

function PsalmVerses({ reading, named }: { reading: PsalterReading; named: boolean }) {
  const Heading = named ? "h4" : "h3";
  return (
    <>
      {named ? (
        <Heading className={css.psalmHeading}>
          {psalmTitle(reading.psalm)} <span className={css.headingIncipit}>{reading.psalm.incipit}</span>
        </Heading>
      ) : null}
      {readingParts(reading).map((part) => (
        <div key={part.verses[0]?.n} className={css.part}>
          {part.heading ? <p className={reader.partSubheading}>{part.heading}</p> : null}
          {part.verses.map((verse) => (
            <p key={verse.n} className={classes("scripture-text", reader.prayer)}>
              <span className={css.verseNumber}>{verse.n}</span> {verse.text}
            </p>
          ))}
        </div>
      ))}
    </>
  );
}
