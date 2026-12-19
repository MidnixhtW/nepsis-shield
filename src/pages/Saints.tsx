import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, isSameDay } from "date-fns";
import { Calendar, ChevronDown, ChevronRight, ExternalLink, Search } from "@/components/icons";
import { useDailyCalendar } from "@/hooks/useDailyCalendar";
import { DailyContentStatus } from "@/components/app/DailyContentStatus";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { browseSaints, searchLocalSaintLibrary, upsertDailySaints, type BrowsedSaint } from "@/lib/localSaintSearch";
import { PatronCard, SaintPlate } from "@/components/app/PatronCard";
import { churchDate } from "@/lib/fastingSeasons";
import { ocaSaintSearchUrl } from "@/lib/patronSaints";
import { toast } from "sonner";
import { PageContainer } from "@/components/app/PageContainer";
import { PageHead } from "@/components/app/PageHead";
import { WesternSaintsCard } from "@/components/app/WesternSaintsCard";
import { CrisisActions } from "@/components/app/CrisisResources";
import { Link } from "react-router";
import { classes } from "@/lib/classes";
import { getTradition, isEasternCatholic } from "@/lib/tradition";
import { useCopied } from "@/hooks/useCopied";
import { AddToMyPrayers } from "@/components/app/AddToMyPrayers";
import { ListenButton } from "@/components/app/ListenButton";
import { needTitle } from "@/lib/myPrayers";
import { SAINT_PAGE_FIT, placementKey } from "@/lib/prayerPlacement";
import { slugify } from "@/lib/churchGuide";
import { OCA_LIFE_FOR_GUIDE_SAINT, fetchOcaIndex, ocaDayKeyOf, ocaDayPath, ocaSaintPath } from "@/lib/ocaSaints";
import css from "./Saints.module.css";

// The button reads "Copied" for two seconds; only a failure gets a toast.
function CopyPrayerButton({ prayer }: { prayer: string }) {
  const [copied, markCopied] = useCopied();
  async function copy() {
    try {
      await navigator.clipboard.writeText(prayer);
      markCopied();
    } catch {
      toast.error("Couldn't copy prayer.");
    }
  }
  return (
    <Button type="button" variant="outline" size="sm" className={css.softBorder} onClick={() => void copy()}>
      {copied ? "Copied" : "Copy prayer"}
    </Button>
  );
}

// The lists come from several sources, some writing "St." and some "Saint". The list says "Saint" throughout.
function saintName(name: string) {
  return name.replace(/^Sts\.\s+/, "Saints ").replace(/^St\.\s+/, "Saint ");
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// One saint in the list: the round mark, the name in the heading face, the date, one line, and where it opens. A saint
// with a page here opens it; the rest open the life on the OCA's website, and say so under the name.
function SaintRow({ saint, today }: { saint: BrowsedSaint; today: Date }) {
  const leaves = !saint.slug && !saint.ocaId;
  const isToday = saint.today || (saint.date ? isSameDay(saint.date, today) : false);
  const inner = (
    <>
      <SaintPlate name={saint.name} slug={saint.slug} />
      <span className={css.saintText}>
        <span className={css.saintName}>{saintName(saint.name)}</span>
        {saint.date || isToday ? (
          <span className={css.saintDate}>
            <Calendar className={css.dateGlyph} />
            <span>
              {saint.date ? format(saint.date, "MMMM d") : null}
              {isToday ? <span className={css.todayMark}>{saint.date ? ", today" : "Today"}</span> : null}
            </span>
          </span>
        ) : null}
        {saint.line ? <span className={css.saintLine}>{saint.line}</span> : null}
        {leaves ? (
          <span className={css.saintLine}>
            The life on oca.org<span className="sr-only">, opens in a new tab</span>
          </span>
        ) : null}
      </span>
    </>
  );
  return (
    <li>
      {saint.slug || saint.ocaId ? (
        <Link to={saint.slug ? `/saints/${saint.slug}` : ocaSaintPath(saint.ocaId!)} className={css.saintRow}>
          {inner}
          <ChevronRight className={css.rowGlyph} />
        </Link>
      ) : (
        <a href={ocaSaintSearchUrl(saint.search)} target="_blank" rel="noopener noreferrer" className={css.saintRow}>
          {inner}
          <ExternalLink className={css.rowGlyph} />
        </a>
      )}
    </li>
  );
}

export default function Saints() {
  const { today, settings, query: q, retry } = useDailyCalendar();
  const dayKey = format(today, "yyyy-MM-dd");
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState<number | null>(null);
  const [showAllPatrons, setShowAllPatrons] = useState(false);

  const currentDaily = useMemo(
    () =>
      q.data?.saints?.length
        ? {
            dateKey: dayKey,
            calendarMode: settings.calendarMode,
            saints: q.data.saints,
            sourceUrl: q.data.sources.ocaDailyUrl,
          }
        : undefined,
    [dayKey, q.data?.saints, q.data?.sources.ocaDailyUrl, settings.calendarMode],
  );

  useEffect(() => {
    if (!currentDaily) return;
    upsertDailySaints(currentDaily);
  }, [currentDaily]);

  const saintSearch = search.trim();
  // The OCA's saints are searched too; their list loads with the first search, not with the page.
  // Once loaded it stays in the query cache, so clearing the search does not drop it.
  const ocaIndex = useQuery({ queryKey: ["oca-index"], queryFn: fetchOcaIndex, enabled: Boolean(saintSearch), staleTime: Infinity });
  const year = churchDate(today, settings.calendarMode).getFullYear();
  const saints = useMemo(
    () => browseSaints({ query: saintSearch, month, calendar: settings.calendarMode, year, currentDaily, oca: ocaIndex.data }),
    [saintSearch, month, settings.calendarMode, year, currentDaily, ocaIndex.data],
  );
  const todaysLives = ocaDayPath(ocaDayKeyOf(churchDate(today, settings.calendarMode)));
  const localResults = useMemo(() => searchLocalSaintLibrary(saintSearch, currentDaily), [saintSearch, currentDaily]);
  const matchingPatronNeeds = localResults.patrons;
  const visiblePatronNeeds = saintSearch || showAllPatrons ? matchingPatronNeeds : matchingPatronNeeds.slice(0, 6);
  const hiddenPatronCount = Math.max(matchingPatronNeeds.length - visiblePatronNeeds.length, 0);
  const ocaSearchQuery = matchingPatronNeeds[0]?.search ?? saints[0]?.search ?? saintSearch;
  // The day's list comes from the OCA calendar; Melkite and Byzantine Catholic calendars may differ.
  const easternCatholic = isEasternCatholic(getTradition(settings));

  // Today's saints lead the page until a search or a month is chosen: the calendar's list when it has loaded, or the
  // saints the app knows for today's date when there is no signal.
  const browsing = !saintSearch && !month;
  const todaysCalendar = q.data?.saints ?? [];
  const todaysLibrary = useMemo(
    () => (browsing && !todaysCalendar.length ? saints.filter((saint) => saint.date && isSameDay(saint.date, today)) : []),
    [browsing, todaysCalendar.length, saints, today],
  );

  const countLine = saints.length
    ? `${saints.length} ${saints.length === 1 ? "saint" : "saints"}${month ? ` in ${MONTHS[month - 1]}` : ""}${saintSearch ? " found" : ""}`
    : saintSearch
      ? `No saint by that name${month ? ` in ${MONTHS[month - 1]}` : ""}. Each day's saints are added here as the calendar loads on this device.`
      : "No saints listed.";

  return (
    <PageContainer width="compact">
      <PageHead
        title="Lives of the Saints"
        parent={{ to: "/learn", label: "Learn" }}
        actions={
          <Button asChild variant="outline" size="sm">
            <a href="https://www.oca.org/saints/lives" target="_blank" rel="noopener noreferrer">Lives on oca.org <ExternalLink className={css.iconAfter} /><span className="sr-only"> (opens in a new tab)</span></a>
          </Button>
        }
      />

      <div className={css.cards}>
        <DailyContentStatus date={today} data={q.data} failed={q.isError} refreshing={q.isFetching} onRetry={retry} />

        <PatronCard />

        <div className={css.finder}>
          <div className={css.searchField}>
            <Search className={css.searchGlyph} />
            <Input
              type="search"
              aria-label="Search saints by name or need"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search saints or needs"
              className={css.searchInput}
            />
          </div>

          <div className={css.months} role="group" aria-label="Month">
            <button type="button" className={css.chip} aria-pressed={month === null} onClick={() => setMonth(null)}>
              All months
            </button>
            {MONTHS.map((name, index) => (
              <button
                key={name}
                type="button"
                className={css.chip}
                aria-pressed={month === index + 1}
                aria-label={name}
                onClick={() => setMonth(month === index + 1 ? null : index + 1)}
              >
                {name.slice(0, 3)}
              </button>
            ))}
          </div>

          <div className={css.countRow}>
            <p className={css.count} role="status">{countLine}</p>
            {saintSearch ? (
              <Button asChild variant="ghost" size="sm">
                <a href={ocaSaintSearchUrl(ocaSearchQuery)} target="_blank" rel="noopener noreferrer">
                  Lives on oca.org <ExternalLink className={css.iconAfter} /><span className="sr-only"> (opens in a new tab)</span>
                </a>
              </Button>
            ) : null}
          </div>
        </div>

        {browsing ? (
          <section aria-labelledby="saints-today" className={css.listSection}>
            <h2 id="saints-today" className={css.listTitle}>
              Today, {format(today, "MMMM d")}
              <span className={css.listNote}> {settings.calendarMode === "julian" ? "Old" : "New"} Calendar</span>
            </h2>
            {todaysCalendar.length ? (
              <ul className={css.saintList} aria-label="Today’s commemorations">
                {todaysCalendar.map((name) => (
                  <SaintRow
                    key={name}
                    today={today}
                    saint={{ id: `today:${name}`, name, month: null, day: null, search: name, haystack: "", date: today, today: true }}
                  />
                ))}
              </ul>
            ) : todaysLibrary.length ? (
              <ul className={css.saintList} aria-label="Today’s commemorations">
                {todaysLibrary.map((saint) => <SaintRow key={saint.id} saint={saint} today={today} />)}
              </ul>
            ) : q.isLoading ? (
              <p className={css.status}>Loading today&rsquo;s saints…</p>
            ) : q.isError ? (
              <p className={css.status}>Today&rsquo;s full list needs a signal. The saints below are kept on this device.</p>
            ) : (
              <p className={css.status}>No saints listed.</p>
            )}
            <Link to={todaysLives} className={classes(css.inlineLink, css.dayLink)}>
              Lives and hymns of today&rsquo;s saints
            </Link>
            {easternCatholic && todaysCalendar.length ? (
              <p className={classes(css.quiet, css.blockNote)}>
                From the Orthodox calendar (OCA). Your eparchy&rsquo;s calendar may list different saints.
              </p>
            ) : null}
          </section>
        ) : null}

        {saints.length ? (
          <section aria-labelledby="saints-list" className={css.listSection}>
            <h2 id="saints-list" className={browsing ? css.listTitle : "sr-only"}>
              {browsing ? "Through the year" : "Saints found"}
            </h2>
            <ul className={css.saintList}>
              {saints.map((saint) => <SaintRow key={saint.id} saint={saint} today={today} />)}
            </ul>
          </section>
        ) : null}

        <Card className={css.card}>
          <h2 className={css.cardTitle}>Patron saints and prayers</h2>
          <p className={classes(css.text, css.measure)}>
            Saints the Church asks in particular needs. Open one to read and copy the prayer, or see{" "}
            <Link to="/saint-prayers" className={css.inlineLink}>every saint&rsquo;s prayer on its own page</Link>.
          </p>

          {saintSearch ? (
            <p className={classes(css.quiet, css.blockNote)}>
              {matchingPatronNeeds.length
                ? `Saints and prayers for “${saintSearch}”.`
                : `Nothing for “${saintSearch}”. Try a need such as grief or travel.`}
            </p>
          ) : null}

          {matchingPatronNeeds.length ? (
            <div className={css.patrons}>
              {visiblePatronNeeds.map((item) => (
                <details key={item.need} className={css.patron}>
                  <summary className={css.patronSummary}>
                    <div>
                      <p className={css.patronNeed}>{item.need}</p>
                      <h3 className={css.patronSaints}>{item.saints}</h3>
                    </div>
                    <p className={css.patronNote}>{item.note}</p>
                    <ChevronDown className={css.patronChevron} />
                  </summary>

                  <div className={css.patronBody}>
                    <ListenButton name={needTitle(item.saints, item.need)} lines={[item.prayer]} />
                    <p className={classes("scripture-text", css.patronPrayer)}>{item.prayer}</p>
                    <div className={css.patronActions}>
                      <CopyPrayerButton prayer={item.prayer} />
                      <AddToMyPrayers prayer={{ id: `need:${placementKey(item.need)}`, title: needTitle(item.saints, item.need), fit: SAINT_PAGE_FIT }} />
                      {OCA_LIFE_FOR_GUIDE_SAINT[slugify(item.saints)] ? (
                        <Button asChild variant="ghost" size="sm">
                          <Link to={ocaSaintPath(OCA_LIFE_FOR_GUIDE_SAINT[slugify(item.saints)])}>Read life</Link>
                        </Button>
                      ) : (
                        <Button asChild variant="ghost" size="sm">
                          <a href={ocaSaintSearchUrl(item.search)} target="_blank" rel="noopener noreferrer">
                            Read life <ExternalLink className={css.iconAfter} /><span className="sr-only"> (opens in a new tab)</span>
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                </details>
              ))}
            </div>
          ) : null}

          {hiddenPatronCount ? (
            <Button type="button" variant="outline" className={classes(css.more, css.softBorder)} onClick={() => setShowAllPatrons(true)}>
              Show {hiddenPatronCount} more saints
            </Button>
          ) : null}

          <p className={css.care}>
            If you may harm yourself or someone else, call emergency services now or tell someone you trust. In the U.S., call or text 988. Prayer and treatment are not enemies.
          </p>
          <CrisisActions />
        </Card>

        <WesternSaintsCard />

        <p className={css.closing}>
          To any saint: “Holy [Name], pray to God for me.”
        </p>
      </div>
    </PageContainer>
  );
}
