// Where today stands in the Church year and in the day itself, for the Pray now card and full-screen prayer.
// The season colors match the Church Year theme (src/styles/themes/seasonal.css) but are used in every theme.
import { format } from "date-fns";
import { currentSeason, type ChurchCalendar } from "@/lib/fastingSeasons";
import { liturgicalSeason, type LiturgicalSeason } from "@/lib/liturgicalSeason";

/** The liturgical color of each season, as an HSL triplet. */
export const SEASON_COLOR: Record<LiturgicalSeason, string> = {
  ordinary: "42 62% 56%", // icon gold
  lent: "272 38% 58%", // violet
  pascha: "356 70% 56%", // paschal crimson
  pentecost: "145 42% 44%", // green
  theotokos: "208 70% 54%", // blue
  "nativity-fast": "348 52% 50%", // wine red
  nativity: "44 80% 54%", // bright gold
};

const FEAST_PHRASE: Partial<Record<LiturgicalSeason, string>> = {
  pascha: "in the Paschal season",
  pentecost: "in the week of Pentecost",
  theotokos: "a feast of the Theotokos",
  nativity: "in the feast of the Nativity",
};

/**
 * The season in a few words: "In the Nativity Fast", "In Great Lent", "A feast of the Theotokos". The fasts come first,
 * then feast seasons; ordinary days have none. `sentence` adds the date, for places that do not show it already.
 */
export function dayInTheChurch(day: Date, calendar: ChurchCalendar) {
  const season = liturgicalSeason(day, calendar);
  const fast = currentSeason(day, calendar)?.season;
  const phrase =
    fast && fast.id !== "paschal" ? `in ${fast.id === "great-lent" || fast.id === "holy-week" ? "" : "the "}${fast.name}` : FEAST_PHRASE[season];
  const date = format(day, "EEEE, MMMM d");
  return {
    season,
    color: SEASON_COLOR[season],
    label: phrase ? phrase.charAt(0).toUpperCase() + phrase.slice(1) : null,
    sentence: phrase ? `${date}, ${phrase}.` : `${date}.`,
  };
}


