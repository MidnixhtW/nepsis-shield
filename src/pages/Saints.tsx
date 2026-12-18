import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { ChevronDown, ChevronRight, ExternalLink } from "@/components/icons";
import { useDailyCalendar } from "@/hooks/useDailyCalendar";
import { DailyContentStatus } from "@/components/app/DailyContentStatus";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { searchLocalSaintLibrary, upsertDailySaints } from "@/lib/localSaintSearch";
import { ocaSaintSearchUrl } from "@/lib/patronSaints";
import { toast } from "sonner";
import { PageContainer } from "@/components/app/PageContainer";
import { PageHead } from "@/components/app/PageHead";
import { WesternSaintsCard } from "@/components/app/WesternSaintsCard";
import { Link } from "react-router";
import { classes } from "@/lib/classes";
import { getTradition, isEasternCatholic } from "@/lib/tradition";
import { useCopied } from "@/hooks/useCopied";
import { AddToMyPrayers } from "@/components/app/AddToMyPrayers";
import { needTitle } from "@/lib/myPrayers";
import { SAINT_PAGE_FIT, placementKey } from "@/lib/prayerPlacement";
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

export default function Saints() {
  const { today, settings, query: q, retry } = useDailyCalendar();
  const dayKey = format(today, "yyyy-MM-dd");
  const [search, setSearch] = useState("");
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
  const localResults = useMemo(() => searchLocalSaintLibrary(saintSearch, currentDaily), [saintSearch, currentDaily]);
  const matchingPatronNeeds = localResults.patrons;
  const visiblePatronNeeds = saintSearch || showAllPatrons ? matchingPatronNeeds : matchingPatronNeeds.slice(0, 6);
  const hiddenPatronCount = Math.max(matchingPatronNeeds.length - visiblePatronNeeds.length, 0);
  const matchingSaintNames = localResults.saintNames;
  const ocaSearchQuery = matchingPatronNeeds[0]?.search ?? matchingSaintNames[0]?.name ?? saintSearch;
  // The day's list comes from the OCA calendar; Melkite and Byzantine Catholic calendars may differ.
  const easternCatholic = isEasternCatholic(getTradition(settings));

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

        <Card className={css.card}>
          <div>
            <div className={css.searchBody}>
              <h2 className={css.cardTitle}>Search the saints</h2>
              <p className={css.text}>
                Type a saint&rsquo;s name, or a need such as grief, travel or illness.
              </p>
              <div className={css.searchRow}>
                <Input
                  aria-label="Search saints by name or need"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by saint or need"
                  className={css.searchInput}
                />
                {saintSearch ? (
                  <Button asChild>
                    <a href={ocaSaintSearchUrl(ocaSearchQuery)} target="_blank" rel="noopener noreferrer">
                      Lives on oca.org <ExternalLink className={css.iconAfter} /><span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </Card>

        {saintSearch ? (
          <Card className={css.card}>
            <h2 className={css.cardTitle}>Saints by name</h2>
            <p className={css.quiet}>From today&rsquo;s calendar, days saved on this device and the patron list.</p>

            {matchingSaintNames.length ? (
              <div className={classes(css.rows, css.nameResults)}>
                {matchingSaintNames.map((item) => item.slug ? (
                  // A saint with a page here opens it; the rest search the OCA's lives of the saints.
                  <Button
                    key={`${item.source}:${item.slug}`}
                    asChild
                    variant="ghost"
                    className={classes("btn-wrap", css.row)}
                  >
                    <Link to={`/saints/${item.slug}`}>
                      <span className={css.rowText}>
                        <span className={css.rowName}>{item.name}</span>
                        <span className={css.rowSource}>Patron list</span>
                      </span>
                      <ChevronRight className={css.icon} />
                    </Link>
                  </Button>
                ) : (
                  <Button
                    key={`${item.source}:${item.dateKey ?? "patron"}:${item.name}`}
                    asChild
                    variant="ghost"
                    className={classes("btn-wrap", css.row)}
                  >
                    <a href={ocaSaintSearchUrl(item.name)} target="_blank" rel="noopener noreferrer">
                      <span className={css.rowText}>
                        <span className={css.rowName}>{item.name}</span>
                        <span className={css.rowSource}>
                          {item.source === "today"
                            ? "Today’s commemoration"
                            : item.source === "patron"
                              ? "Patron list"
                              : `Commemorated ${item.dateKey}`}
                        </span>
                      </span>
                      <ExternalLink className={css.icon} /><span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </Button>
                ))}
              </div>
            ) : (
              <p className={classes(css.quiet, css.blockNote)}>
                No saint by that name yet. Each day&rsquo;s saints are added here as the calendar loads on this device.
              </p>
            )}
          </Card>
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
                    <p className={classes("scripture-text", css.patronPrayer)}>{item.prayer}</p>
                    <div className={css.patronActions}>
                      <CopyPrayerButton prayer={item.prayer} />
                      <AddToMyPrayers prayer={{ id: `need:${placementKey(item.need)}`, title: needTitle(item.saints, item.need), fit: SAINT_PAGE_FIT }} />
                      <Button asChild variant="ghost" size="sm">
                        <a href={ocaSaintSearchUrl(item.search)} target="_blank" rel="noopener noreferrer">
                          Read life <ExternalLink className={css.iconAfter} /><span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      </Button>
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
            If you may harm yourself or someone else, call emergency services now or tell someone you trust. In the U.S., call or text <a href="tel:988" className={css.careLink}>988</a>. Prayer and treatment are not enemies.
          </p>
        </Card>

        <WesternSaintsCard />

        <Card className={css.card}>
          <details>
            <summary className={css.todaySummary}>
              <div className={css.todayHead}>
                <div>
                  <h2 className={css.cardTitle}>Today’s commemorations</h2>
                  <p className={css.quiet}>
                    {format(today, "MMMM d")}, {settings.calendarMode === "julian" ? "Old" : "New"} Calendar
                  </p>
                </div>
                <span className={css.openHint}>Open list</span>
              </div>
            </summary>

            <div className={classes(css.rows, css.commemorations)}>
              {q.isLoading ? (
                <p className={css.status}>Loading today&rsquo;s saints…</p>
              ) : q.isError ? (
                <p className={css.error}>Today&rsquo;s saints did not load. They need a signal.</p>
              ) : (q.data?.saints ?? []).length ? (
                (q.data?.saints ?? []).map((s) => (
                  <Button
                    key={s}
                    asChild
                    variant="ghost"
                    className={classes("btn-wrap", css.row, css.rowCompact)}
                  >
                    <a href={ocaSaintSearchUrl(s)} target="_blank" rel="noopener noreferrer">
                      <span className={css.commemoration}>{s}</span>
                      <ExternalLink className={css.icon} /><span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </Button>
                ))
              ) : (
                <p className={css.status}>No saints listed.</p>
              )}
            </div>
            {easternCatholic && (q.data?.saints ?? []).length ? (
              <p className={classes(css.quiet, css.blockNote)}>
                From the Orthodox calendar (OCA). Your eparchy&rsquo;s calendar may list different saints.
              </p>
            ) : null}
          </details>
        </Card>

        <p className={css.closing}>
          To any saint: “Holy [Name], pray to God for me.”
        </p>
      </div>
    </PageContainer>
  );
}
