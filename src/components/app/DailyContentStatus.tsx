import { format } from "date-fns";
import { CloudOff, ExternalLink, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildOcaDailyUrl, type DailyData } from "@/lib/orthocal";

export function DailyContentStatus({ date, data, failed, refreshing, onRetry }: {
  date: Date;
  data?: DailyData;
  failed: boolean;
  refreshing: boolean;
  onRetry: () => Promise<unknown>;
}) {
  // A saved copy is the normal case, so it gets one quiet line, not a warning: the readings are all there. Only a
  // failed day with nothing saved gets the full notice.
  const offline = typeof navigator !== "undefined" && navigator.onLine === false;
  if (data?.cache && (data.cache.stale || offline)) {
    return (
      <div className="my-2 flex flex-wrap items-center gap-2">
        <span role="status" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <CloudOff aria-hidden className="h-3.5 w-3.5" /> Saved {format(new Date(data.cache.savedAt), "MMM d")} for offline use
        </span>
        <button
          type="button"
          disabled={refreshing}
          onClick={() => void onRetry()}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-foreground underline decoration-border underline-offset-[3px] hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
        >
          <RefreshCw aria-hidden className="h-3.5 w-3.5" /> {refreshing ? "Refreshing…" : "Refresh"}
        </button>
      </div>
    );
  }
  if (!failed) return null;
  return (
    <div className="my-3">
      <p role="status" className="text-sm leading-relaxed text-foreground">
        {data?.cache
          ? `The daily calendar could not be refreshed. Showing the copy for ${format(data.date, "MMMM d, yyyy")} (${data.calendarMode === "julian" ? "Old" : "New"} Calendar), saved ${format(new Date(data.cache.savedAt), "MMM d, h:mm a")}.`
          : `The daily calendar for ${format(date, "MMMM d, yyyy")} could not be loaded. Check your connection, or use your parish calendar.`}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" disabled={refreshing} onClick={() => void onRetry()}>
          <RefreshCw aria-hidden="true" className="h-4 w-4" /> {refreshing ? "Trying again…" : "Try again"}
        </Button>
        <Button asChild size="sm" variant="ghost">
          <a href={buildOcaDailyUrl(date)} target="_blank" rel="noopener noreferrer">
            The day on oca.org <ExternalLink aria-hidden="true" className="h-4 w-4" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </Button>
      </div>
    </div>
  );
}
