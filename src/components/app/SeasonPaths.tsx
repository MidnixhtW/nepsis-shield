import { format } from "date-fns";
import { Link } from "react-router";
import { Card } from "@/components/ui/card";
import { useSettings } from "@/hooks/useSettings";
import { currentSeason, daysBetween, seasonsForYear, type SeasonId, type SeasonInstance } from "@/lib/fastingSeasons";
import css from "./SeasonPaths.module.css";

const FASTS: SeasonId[] = ["great-lent", "apostles-fast", "dormition-fast", "nativity-fast"];

function withArticle(season: SeasonInstance) {
  return season.id === "great-lent" ? season.name : `The ${season.name}`;
}

/** Each of the four fasts, the one under way first, then the rest in the order they come. */
function fastsInOrder(today: Date, calendar: Parameters<typeof seasonsForYear>[1]) {
  const year = today.getFullYear();
  const all = [...seasonsForYear(year - 1, calendar), ...seasonsForYear(year, calendar), ...seasonsForYear(year + 1, calendar)];
  return FASTS.map((id) => all.filter((season) => season.id === id).find((season) => season.end >= today))
    .filter((season): season is SeasonInstance => !!season)
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

// Learn, Seasons and paths: the Church's four fasts, each opening its own page, above the short guided paths.
export function SeasonPaths() {
  const { settings } = useSettings();
  const today = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
  const active = currentSeason(today, settings.calendarMode);
  const fasts = fastsInOrder(today, settings.calendarMode);
  return (
    <Card className={css.card}>
      <h2 className={css.title}>The fasts</h2>
      <p className={css.intro}>Besides Wednesdays and Fridays, the Church keeps four fasts a year together. Each has a page with its days, its prayer and the feast at the end.</p>
      <ul className={css.list}>
        {fasts.map((season) => {
          const now = active?.season.key === season.key;
          return (
            <li key={season.key}>
              <Link to={`/fasts/${season.id}`} className={css.link}>
                <span className={css.name}>{withArticle(season)}</span>
                <span className={css.when}>
                  {now
                    ? `Day ${active.index + 1} of ${season.length}, until ${format(season.end, "MMMM d")}`
                    : `${season.length === 1 ? `${format(season.start, "MMMM d")}, one day this year` : `${format(season.start, "MMMM d")} to ${format(season.end, "MMMM d")}`}, ${daysBetween(today, season.start) === 1 ? "from tomorrow" : `in ${daysBetween(today, season.start)} days`}`}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
