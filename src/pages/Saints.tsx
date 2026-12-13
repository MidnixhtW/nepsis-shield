import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { Copy, ExternalLink } from "lucide-react";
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

async function copyPrayer(label: string, prayer: string) {
  try {
    await navigator.clipboard.writeText(prayer);
    toast.success(`${label} prayer copied.`);
  } catch {
    toast.error("Couldn't copy prayer.");
  }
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

  return (
    <PageContainer width="compact">
      <PageHead
        title="Lives of the Saints"
        actions={
          <Button asChild variant="outline" size="sm">
            <a href="https://www.oca.org/saints/lives" target="_blank" rel="noopener noreferrer"><span className="sr-only"> (opens in a new tab) </span>OCA Lives <ExternalLink className="ml-2 h-4 w-4" /></a>
          </Button>
        }
      />

      <div className="grid gap-4">
        <DailyContentStatus date={today} data={q.data} failed={q.isError} refreshing={q.isFetching} onRetry={retry} />

        <Card className="py-4 sm:py-5">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-semibold">Search the saints</h2>
              <p className="mt-1 text-sm leading-relaxed text-foreground">
                Type a saint&rsquo;s name, or a need such as grief, travel or illness.
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
                <Input
                  aria-label="Search saints by need, name, or prayer"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by saint, need or prayer"
                  className="h-11"
                />
                {saintSearch ? (
                  <Button asChild>
                    <a href={ocaSaintSearchUrl(ocaSearchQuery)} target="_blank" rel="noopener noreferrer"><span className="sr-only"> (opens in a new tab) </span>
                      Search OCA lives <ExternalLink className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </Card>

        {saintSearch ? (
          <Card className="py-4 sm:py-5">
            <h2 className="text-lg font-semibold">Saints by name</h2>
            <p className="mt-1 text-sm text-muted-foreground">From today&rsquo;s calendar, days saved on this device and the patron list.</p>

            {matchingSaintNames.length ? (
              <div className="mt-4 grid divide-y divide-border/60">
                {matchingSaintNames.map((item) => (
                  <Button
                    key={`${item.source}:${item.dateKey ?? "patron"}:${item.name}`}
                    asChild
                    variant="ghost"
                    className="btn-wrap h-auto min-h-12 justify-between rounded-none px-1 py-3"
                  >
                    <a href={ocaSaintSearchUrl(item.name)} target="_blank" rel="noopener noreferrer"><span className="sr-only"> (opens in a new tab) </span>
                      <span className="min-w-0 text-left">
                        <span className="block font-medium">{item.name}</span>
                        <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                          {item.source === "today"
                            ? "Today’s commemoration"
                            : item.source === "patron"
                              ? "Patron list"
                              : `Commemorated ${item.dateKey}`}
                        </span>
                      </span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                No saint by that name yet. Each day&rsquo;s saints are added here as the calendar loads on this device.
              </p>
            )}
          </Card>
        ) : null}

        <Card className="py-4 sm:py-5">
          <h2 className="text-lg font-semibold">Patron saints and prayers</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-foreground">
            Saints the Church asks in particular needs. Open one to read and copy the prayer, or see{" "}
            <Link to="/saint-prayers" className="font-semibold text-foreground underline decoration-border underline-offset-[3px] hover:decoration-foreground">every saint&rsquo;s prayer on its own page</Link>.
          </p>

          {saintSearch ? (
            <p className="mt-4 text-sm text-muted-foreground">
              {matchingPatronNeeds.length
                ? `Saints and prayers for “${saintSearch}”.`
                : `Nothing for “${saintSearch}”. Try grief, illness, family, work or travel.`}
            </p>
          ) : null}

          {matchingPatronNeeds.length ? (
            <div className="mt-4 divide-y divide-border/60 border-y border-border/60">
              {visiblePatronNeeds.map((item) => (
                <details key={item.need} className="group py-3">
                  <summary className="min-h-11 cursor-pointer list-none rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{item.need}</p>
                        <h3 className="mt-1 text-sm font-medium text-foreground">{item.saints}</h3>
                      </div>
                      <span className="mt-0.5 shrink-0 text-xs font-medium text-muted-foreground group-open:hidden">Prayer</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-foreground">{item.note}</p>
                  </summary>

                  <div className="mt-3">
                    <p className="scripture-text text-base text-foreground">{item.prayer}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button type="button" variant="outline" size="sm" className="border-border/60" onClick={() => void copyPrayer(item.need, item.prayer)}>
                        <Copy className="mr-2 h-4 w-4" /> Copy prayer
                      </Button>
                      <Button asChild variant="ghost" size="sm">
                        <a href={ocaSaintSearchUrl(item.search)} target="_blank" rel="noopener noreferrer"><span className="sr-only"> (opens in a new tab) </span>
                          Read life <ExternalLink className="ml-2 h-4 w-4" />
                        </a>
                      </Button>
                    </div>
                  </div>
                </details>
              ))}
            </div>
          ) : null}

          {hiddenPatronCount ? (
            <Button type="button" variant="outline" className="mt-4 border-border/60" onClick={() => setShowAllPatrons(true)}>
              Show {hiddenPatronCount} more saints
            </Button>
          ) : null}

          <p className="mt-4 text-sm leading-relaxed text-foreground">
            If you may harm yourself or someone else, seek immediate help from emergency services, a trusted person, clergy, or a qualified clinician. Prayer and treatment are not enemies.
          </p>
        </Card>

        <WesternSaintsCard />

        <Card className="py-4 sm:py-5">
          <details>
            <summary className="cursor-pointer list-none">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold">Today’s commemorations</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {format(today, "MMMM d")}, {settings.calendarMode === "julian" ? "Old" : "New"} Calendar
                  </p>
                </div>
                <span className="text-xs font-medium text-muted-foreground">Open list</span>
              </div>
            </summary>

            <div className="mt-4 grid divide-y divide-border/60">
              {q.isLoading ? (
                <p className="text-sm text-muted-foreground">Loading…</p>
              ) : q.isError ? (
                <p className="text-sm text-destructive">Couldn't load saints today.</p>
              ) : (q.data?.saints ?? []).length ? (
                (q.data?.saints ?? []).map((s) => (
                  <Button
                    key={s}
                    asChild
                    variant="ghost"
                    className="btn-wrap h-auto min-h-11 justify-between rounded-none px-1 py-2"
                  >
                    <a href={ocaSaintSearchUrl(s)} target="_blank" rel="noopener noreferrer"><span className="sr-only"> (opens in a new tab) </span>
                      <span className="font-medium">{s}</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No saints listed.</p>
              )}
            </div>
          </details>
        </Card>

        <p className="px-1 text-sm leading-relaxed text-foreground">
          To any saint: “Holy [Name], pray to God for me.”
        </p>
      </div>
    </PageContainer>
  );
}
