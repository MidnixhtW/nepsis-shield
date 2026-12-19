import { Fragment, type ReactNode } from "react";
import { Link, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { addDays, format } from "date-fns";
import { ChevronLeft, ChevronRight, ExternalLink } from "@/components/icons";
import { PageContainer } from "@/components/app/PageContainer";
import { PageHead } from "@/components/app/PageHead";
import { useSettings } from "@/hooks/useSettings";
import { fixedDate } from "@/lib/fastingSeasons";
import { classes } from "@/lib/classes";
import type { CalendarMode } from "@/lib/settings";
import {
  OCA_CREDIT,
  fetchOcaDay,
  isOcaDayKey,
  ocaDayKeyOf,
  ocaDayPath,
  ocaSaintPath,
  ocaWebUrl,
  type OcaHymn,
  type OcaRun,
  type OcaSaint,
} from "@/lib/ocaSaints";
import ocaSaintDays from "@/content/ocaSaintDays.json";
import css from "./OcaSaints.module.css";

// Which day's file holds each saint, so a saint's page loads that one day only.
const DAY_OF_SAINT = new Map<string, string>(
  Object.entries(ocaSaintDays as Record<string, string[]>).flatMap(([day, ids]) => ids.map((id) => [id, day] as [string, string])),
);

// 2028 is a leap year, so February 29 has a date too. Only the month and day are shown.
const LEAP_YEAR = 2028;

function churchDay(key: string) {
  const [month, day] = key.split("-").map(Number);
  return { month, day };
}

/** "January 1" for "01-01". */
function dayName(key: string) {
  const { month, day } = churchDay(key);
  return format(new Date(LEAP_YEAR, month - 1, day), "MMMM d");
}

/** The feast on the person's calendar first, then on the other. */
function calendarLine(key: string, calendar: CalendarMode) {
  const { month, day } = churchDay(key);
  const newDate = format(fixedDate(LEAP_YEAR, month, day, "gregorian"), "MMMM d");
  const oldDate = format(fixedDate(LEAP_YEAR, month, day, "julian"), "MMMM d");
  return calendar === "julian"
    ? `${oldDate} on the Old Calendar, ${newDate} on the New Calendar.`
    : `${newDate} on the New Calendar, ${oldDate} on the Old Calendar.`;
}

function useOcaDay(key: string | undefined) {
  return useQuery({
    queryKey: ["oca-day", key],
    queryFn: () => fetchOcaDay(key!),
    enabled: Boolean(key),
    staleTime: Infinity,
    gcTime: 1000 * 60 * 30,
  });
}

function Credit({ saint }: { saint?: OcaSaint }) {
  return (
    <footer className={css.credit}>
      <p>{OCA_CREDIT}</p>
      {saint ? (
        <a href={ocaWebUrl(saint)} target="_blank" rel="noopener noreferrer" className={css.quietLink}>
          Read on oca.org <ExternalLink className={css.glyph} />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ) : null}
    </footer>
  );
}

function Status({ children }: { children: ReactNode }) {
  return (
    <p className={css.status} role="status">
      {children}
    </p>
  );
}

function NeedsConnection() {
  return <Status>These saints need a connection the first time they are opened. After that they stay on this device.</Status>;
}

/** A run of text; a line break in the source starts a new line. */
function Text({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, index) => (
        <Fragment key={index}>
          {index > 0 ? <br /> : null}
          {line}
        </Fragment>
      ))}
    </>
  );
}

function Run({ run }: { run: OcaRun }) {
  if (typeof run === "string") return <Text text={run} />;
  let node: ReactNode = <Text text={run.text} />;
  if (run.em) node = <em>{node}</em>;
  if (run.sup) node = <sup>{node}</sup>;
  if (run.link && DAY_OF_SAINT.has(run.link)) {
    return (
      <Link to={ocaSaintPath(run.link)} className={css.inlineLink}>
        {node}
      </Link>
    );
  }
  return <>{node}</>;
}

function Hymn({ hymn }: { hymn: OcaHymn }) {
  return (
    <section className={css.hymn}>
      <h2 className={css.hymnTitle}>{hymn.kind}</h2>
      {hymn.tone ? <p className={css.tone}>Tone {hymn.tone}</p> : null}
      {hymn.note ? <p className={css.note}>{hymn.note}</p> : null}
      <p className={classes("scripture-text", css.verse)}>
        {hymn.lines.map((line, index) => (
          <Fragment key={index}>
            {index > 0 ? <br /> : null}
            {line}
          </Fragment>
        ))}
      </p>
    </section>
  );
}

function SaintView({ id }: { id: string }) {
  const { settings } = useSettings();
  const key = DAY_OF_SAINT.get(id);
  const query = useOcaDay(key);
  const parent = key ? { to: ocaDayPath(key), label: dayName(key) } : { to: "/saints", label: "Saints" };

  if (!key) {
    return (
      <>
        <PageHead title="Saint not found" parent={parent} />
        <Status>There is no saint at this address.</Status>
      </>
    );
  }

  const saint = query.data?.saints.find((item) => item.id === id);
  if (!saint) {
    return (
      <>
        <PageHead title={dayName(key)} parent={{ to: "/saints", label: "Saints" }} />
        {query.isError ? <NeedsConnection /> : query.isPending ? <Status>Loading the life.</Status> : <Status>There is no saint at this address.</Status>}
        <Credit />
      </>
    );
  }

  return (
    <article>
      <PageHead title={saint.title} parent={parent} />
      <p className={css.lead}>{calendarLine(saint.date, settings.calendarMode)}</p>
      {saint.hymns.map((hymn, index) => (
        <Hymn key={index} hymn={hymn} />
      ))}
      <section className={css.life} aria-labelledby="oca-life">
        <h2 id="oca-life" className={css.sectionTitle}>The life</h2>
        {saint.life.length ? (
          <div className={classes("scripture-text", css.lifeText)}>
            {saint.life.map((paragraph, index) => (
              <p key={index}>
                {paragraph.map((run, at) => (
                  <Run key={at} run={run} />
                ))}
              </p>
            ))}
          </div>
        ) : (
          <p className={css.status}>The life will be added here soon. It can be read on oca.org now.</p>
        )}
      </section>
      <Credit saint={saint} />
    </article>
  );
}

function DayView({ dayKey }: { dayKey: string }) {
  const { settings } = useSettings();
  const query = useOcaDay(dayKey);
  const { month, day } = churchDay(dayKey);
  const date = new Date(LEAP_YEAR, month - 1, day);
  const previous = ocaDayKeyOf(addDays(date, -1));
  const next = ocaDayKeyOf(addDays(date, 1));
  return (
    <article>
      <PageHead title={dayName(dayKey)} parent={{ to: "/saints", label: "Saints" }} />
      <p className={css.lead}>{calendarLine(dayKey, settings.calendarMode)}</p>
      <section aria-labelledby="oca-day-saints" className={css.daySection}>
        <h2 id="oca-day-saints" className={css.sectionTitle}>Saints of the day</h2>
        {query.data ? (
          <ul className={css.dayList}>
            {query.data.saints.map((saint) => (
              <li key={saint.id}>
                <Link to={ocaSaintPath(saint.id)} className={css.dayRow}>
                  <span className={css.dayText}>
                    <span className={css.dayName}>{saint.title}</span>
                    {saint.lifePending ? (
                      <span className={css.dayNote}>{saint.hymns.length ? "Hymns now, the life soon" : "The life soon"}</span>
                    ) : null}
                  </span>
                  <ChevronRight className={css.rowGlyph} />
                </Link>
              </li>
            ))}
          </ul>
        ) : query.isError ? (
          <NeedsConnection />
        ) : (
          <Status>Loading the saints.</Status>
        )}
      </section>
      <nav aria-label="Other days" className={css.dayNav}>
        <Link to={ocaDayPath(previous)} className={css.dayStep}>
          <ChevronLeft className={css.glyph} />
          {dayName(previous)}
        </Link>
        <Link to={ocaDayPath(next)} className={css.dayStep}>
          {dayName(next)}
          <ChevronRight className={css.glyph} />
        </Link>
      </nav>
      <Credit />
    </article>
  );
}

/** /saints/oca/<id> (a saint) and /saints/oca/day/<MM-DD> (a day's saints). Drawn in the browser only. */
export default function OcaSaints({ view }: { view: "saint" | "day" }) {
  const params = useParams();
  return (
    <PageContainer width="compact">
      {view === "day" ? (
        isOcaDayKey(params.day) && dayExists(params.day) ? (
          <DayView key={params.day} dayKey={params.day} />
        ) : (
          <>
            <PageHead title="Day not found" parent={{ to: "/saints", label: "Saints" }} />
            <Status>There is no day at this address.</Status>
          </>
        )
      ) : (
        <SaintView key={params.id} id={params.id ?? ""} />
      )}
    </PageContainer>
  );
}

function dayExists(key: string) {
  return key in (ocaSaintDays as Record<string, string[]>);
}
