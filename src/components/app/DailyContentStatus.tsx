import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "@/components/icons";
import { buildOcaDailyUrl, type DailyData } from "@/lib/orthocal";
import css from "./DailyContentStatus.module.css";

export function DailyContentStatus({ date, data, failed, refreshing, onRetry }: {
  date: Date;
  data?: DailyData;
  failed: boolean;
  refreshing: boolean;
  onRetry: () => Promise<unknown>;
}) {
  // A saved copy is the normal case, so it gets one quiet line, not a warning: the readings are all there. Only a
  // failed day with nothing saved gets the notice: one message, a reload and the source, nothing else.
  const offline = typeof navigator !== "undefined" && navigator.onLine === false;
  if (data?.cache && (data.cache.stale || offline)) {
    return (
      <div className={css.savedRow}>
        <span role="status" className={css.savedNote}>
          Saved {format(new Date(data.cache.savedAt), "MMM d")} for offline use
        </span>
        <button
          type="button"
          disabled={refreshing}
          onClick={() => void onRetry()}
          className={css.refresh}
        >
          {refreshing ? "Refreshing…" : "Refresh"}
        </button>
      </div>
    );
  }
  if (!failed) return null;
  return (
    <div className={css.notice}>
      <p role="status" className={css.message}>
        {data?.cache
          ? `The daily calendar could not be refreshed. Showing the copy for ${format(data.date, "MMMM d, yyyy")} (${data.calendarMode === "julian" ? "Old" : "New"} Calendar), saved ${format(new Date(data.cache.savedAt), "MMM d, h:mm a")}.`
          : `Couldn't load the calendar for ${format(date, "MMMM d, yyyy")}. Prayers and saved days still open with no signal.`}
      </p>
      <div className={css.actions}>
        <Button type="button" size="sm" variant="outline" disabled={refreshing} onClick={() => void onRetry()}>
          {refreshing ? "Reloading…" : "Reload calendar"}
        </Button>
        <Button asChild size="sm" variant="ghost">
          <a href={buildOcaDailyUrl(date)} target="_blank" rel="noopener noreferrer">
            The day on oca.org <ExternalLink />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </Button>
      </div>
    </div>
  );
}
