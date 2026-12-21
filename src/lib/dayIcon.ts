// The icon shown across the top of Today: the feast when there is one, otherwise the season's icon.
// Every image is a public-domain icon from Wikimedia Commons, copied into public/icons/days so loading one
// sends nothing to another site (Commons sets tracking cookies on image requests). The source link stays for credit.
import { churchDate, currentSeason, daysBetween, journeyDay, paschaFor, type ChurchCalendar, type SeasonInstance } from "./fastingSeasons";
import { liturgicalSeason, SEASON_LABELS } from "./liturgicalSeason";

export type DayIcon = {
  /** What the day is, e.g. "The Dormition of the Theotokos". */
  title: string;
  /** A feast with its own icon, a season's icon, or an ordinary day. */
  kind: "feast" | "season" | "ordinary";
  imageUrl: string;
  sourceUrl: string;
  alt: string;
  credit: string;
  /** The local file's size in pixels, so the page keeps the icon's space before it loads. */
  width: number;
  height: number;
};

/** The local copy's name: the Commons file name in lowercase words, e.g. "Chora Anastasis1.jpg" -> "chora-anastasis1". */
function localName(file: string) {
  return file
    .replace(/\.[a-z]+$/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60)
    .replace(/-$/, "");
}

/** Pixel sizes of the copies in public/icons/days (long side 900). */
const SIZES: Record<string, [number, number]> = {
  "1400-10-theophanes-the-greek-transfiguration-anagoria": [654, 900],
  "annunciation-ustyuzhskoe": [536, 754],
  "baptism-15th-c-annunciation-cathedral-in-moscow": [679, 900],
  "chora-anastasis1": [900, 674],
  "lamentation-icon-nerezi-mk": [480, 297],
  "mikharkhangel": [741, 900],
  "nativity-15th-c-annunciation-cathedral-in-moscow": [678, 900],
  "novgorod-school-saint-nicholas-ng-m-02422-national-museum-of": [638, 900],
  "saint-george-icon-novgorod-icon-painting-school-15th-cent-ve": [679, 900],
  "spas-vsederzhitel-sinay": [482, 900],
  "the-descent-of-the-holy-spirit-novgorod": [545, 727],
  "the-ladder-of-divine-ascent-monastery-of-st-catherine-sinai": [628, 900],
  "theofanus-uspenie": [721, 900],
  "vladimirskaya": [456, 681],
};

function commons(file: string, alt: string, credit: string) {
  const [width, height] = SIZES[localName(file)] ?? [600, 800];
  const name = encodeURIComponent(file.replace(/ /g, "_"));
  return {
    imageUrl: `/icons/days/${localName(file)}.webp`,
    sourceUrl: `https://commons.wikimedia.org/wiki/File:${name}`,
    alt,
    credit,
    width,
    height,
  };
}

const ICONS = {
  pantocrator: commons("Spas vsederzhitel sinay.jpg", "Sixth-century icon of Christ Pantocrator from Saint Catherine's Monastery, Sinai", "Christ Pantocrator, 6th c., Sinai"),
  ladder: commons("The Ladder of Divine Ascent Monastery of St Catherine Sinai 12th century.jpg", "Twelfth-century icon of the Ladder of Divine Ascent, monks climbing toward Christ", "The Ladder of Divine Ascent, 12th c., Sinai"),
  lamentation: commons("Lamentation icon Nerezi MK.jpg", "Byzantine fresco of the Lamentation over the body of Christ at Nerezi", "The Lamentation, 1164, Nerezi"),
  anastasis: commons("Chora Anastasis1.jpg", "Fresco of the Resurrection: Christ raising Adam and Eve from Hades, Chora Church", "The Anastasis, 14th c., Chora Church"),
  pentecost: commons("The Descent of the Holy Spirit Novgorod.jpeg", "Novgorod icon of the descent of the Holy Spirit on the Apostles", "Pentecost, Novgorod school"),
  vladimir: commons("Vladimirskaya.jpg", "The Vladimir icon of the Mother of God holding the Christ Child cheek to cheek", "Theotokos of Vladimir, 12th c."),
  annunciation: commons("Annunciation Ustyuzhskoe.jpg", "The Ustyug Annunciation icon: the Archangel Gabriel and the Theotokos", "The Ustyug Annunciation, 12th c."),
  dormition: commons("Theofanus uspenie.jpg", "Icon of the Dormition of the Theotokos attributed to Theophanes the Greek", "The Dormition, Theophanes the Greek"),
  transfiguration: commons("1400-10 Theophanes the Greek Transfiguration anagoria.JPG", "Icon of the Transfiguration of Christ on Mount Tabor attributed to Theophanes the Greek", "The Transfiguration, Theophanes the Greek"),
  nativity: commons("Nativity (15th c., Annunciation Cathedral in Moscow).jpg", "Fifteenth-century icon of the Nativity of Christ from the Annunciation Cathedral, Moscow", "The Nativity, 15th c., Moscow Kremlin"),
  theophany: commons("Baptism (15th c., Annunciation Cathedral in Moscow).jpg", "Fifteenth-century icon of the Baptism of Christ in the Jordan", "Theophany, 15th c., Moscow Kremlin"),
  george: commons("Saint George icon. Novgorod icon-painting school, 15th cent.., Veliky Novgorod, Russia. Tretyakov Gallery.jpg", "Novgorod icon of Saint George on a white horse slaying the dragon", "Saint George, 15th c., Novgorod"),
  michael: commons("Mikharkhangel.jpg", "Thirteenth-century Byzantine icon of the Archangel Michael from Saint Catherine's Monastery, Sinai", "Archangel Michael, 13th c., Sinai"),
  nicholas: commons("Novgorod School - Saint Nicholas - NG.M.02422 - National Museum of Art, Architecture and Design.jpg", "Novgorod icon of Saint Nicholas the Wonderworker", "Saint Nicholas, Novgorod school"),
} as const;

// Great Feasts counted from Pascha. The Ascension has the Pantocrator until a public-domain Ascension icon is added:
// the Anastasis shows the descent into Hades, which is not this feast.
const MOVABLE_ICON: Record<"palm" | "ascension", keyof typeof ICONS> = {
  palm: "pantocrator",
  ascension: "pantocrator",
};

// Fixed feasts by church date (month-day).
const FIXED: Record<string, { title: string; icon: keyof typeof ICONS }> = {
  "1-6": { title: "Theophany", icon: "theophany" },
  "2-2": { title: "The Meeting of the Lord", icon: "vladimir" },
  "3-25": { title: "The Annunciation", icon: "annunciation" },
  "4-23": { title: "Great Martyr George", icon: "george" },
  "8-6": { title: "The Transfiguration", icon: "transfiguration" },
  "8-15": { title: "The Dormition of the Theotokos", icon: "dormition" },
  "9-8": { title: "The Nativity of the Theotokos", icon: "vladimir" },
  "9-14": { title: "The Exaltation of the Cross", icon: "pantocrator" },
  "11-8": { title: "Synaxis of the Archangels", icon: "michael" },
  "11-21": { title: "The Entry of the Theotokos", icon: "vladimir" },
  "12-6": { title: "Saint Nicholas", icon: "nicholas" },
  "12-25": { title: "The Nativity of Christ", icon: "nativity" },
};

export function dayIcon(day: Date, calendar: ChurchCalendar): DayIcon {
  const fromPascha = daysBetween(paschaFor(day.getFullYear(), calendar), day);
  if (fromPascha === 0) return { title: "Pascha: Christ is risen!", kind: "feast", ...ICONS.anastasis };
  if (fromPascha === -2 || fromPascha === -1) return { title: fromPascha === -2 ? "Holy Friday" : "Holy Saturday", kind: "feast", ...ICONS.lamentation };
  if (fromPascha === -7) return { title: "The Entry into Jerusalem", kind: "feast", ...ICONS[MOVABLE_ICON.palm] };
  if (fromPascha === 39) return { title: "The Ascension", kind: "feast", ...ICONS[MOVABLE_ICON.ascension] };
  if (fromPascha === 49) return { title: "Pentecost", kind: "feast", ...ICONS.pentecost };

  const church = churchDate(day, calendar);
  const fixed = FIXED[`${church.getMonth() + 1}-${church.getDate()}`];
  if (fixed) return { title: fixed.title, kind: "feast", ...ICONS[fixed.icon] };

  const season = liturgicalSeason(day, calendar);
  const title = SEASON_LABELS[season];
  switch (season) {
    case "lent":
      return { title, kind: "season", ...ICONS.ladder };
    case "pascha":
      return { title: "The Paschal season", kind: "season", ...ICONS.anastasis };
    case "pentecost":
      return { title: "The week of Pentecost", kind: "season", ...ICONS.pentecost };
    case "theotokos":
      return { title, kind: "season", ...ICONS.vladimir };
    case "nativity-fast":
      // From the Forefeast on 20 December the hymns already call Bethlehem to make ready, so the feast's own icon shows.
      return { title, kind: "season", ...(church.getMonth() === 11 && church.getDate() >= 20 ? ICONS.nativity : ICONS.vladimir) };
    case "nativity":
      return { title, kind: "season", ...(church.getMonth() === 0 && church.getDate() >= 6 ? ICONS.theophany : ICONS.nativity) };
    default:
      return { title: "Today", kind: "ordinary", ...ICONS.pantocrator };
  }
}

const ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];

// Journey titles that only say where the season stands ("Nativity Fast, day 12", "Great Lent, week 3"), not a day
// the Church names. On those days the season itself is the heading.
function isNamedDay(title: string, season: SeasonInstance) {
  return !(
    title.startsWith(season.name) ||
    /^Great Lent, week \d/.test(title) ||
    /^Week \d+: /.test(title) ||
    title === "Paschal season" ||
    title === "Between Ascension and Pentecost"
  );
}

// Where the season stands, the way the Church says it: "fifth week", "Bright Week", "fourth week of Pascha".
function seasonTime(season: SeasonInstance, index: number) {
  const week = ORDINALS[Math.min(Math.floor(index / 7), ORDINALS.length - 1)];
  if (season.id === "holy-week") return "Holy Week";
  if (season.id === "paschal") {
    if (index === 0 || index >= 49) return "";
    return index < 7 ? "Bright Week" : `${week} week of Pascha`;
  }
  return `${week} week`;
}

/** The season and where it stands, for the header and the widget: "Nativity Fast, fifth week", "Bright Week". */
export function seasonTimeLine(day: Date, calendar: ChurchCalendar): string {
  const active = currentSeason(day, calendar);
  if (!active) return "";
  const time = seasonTime(active.season, active.index);
  if (!time) return active.season.id === "paschal" ? "The Paschal season" : active.season.name;
  if (time.endsWith(" Week") || time.includes("Pascha")) return time;
  return `${active.season.name}, ${time}`;
}

export type TodayHeading = {
  /** The day's name for Today's heading, or "" on an ordinary day (the banner then uses a saint or the date). */
  heading: string;
  /** Where the heading came from: a day the season's journey names, a feast with its own icon, or the season. */
  source: "journey" | "feast" | "season" | "ordinary";
  /** The season's time for the line under the heading ("Nativity Fast, fifth week"), or "" outside a season. */
  time: string;
};

/** Today's heading: the day the season's journey names first, then a feast, then the season. dayIcon gives the image. */
export function todayHeading(day: Date, calendar: ChurchCalendar): TodayHeading {
  const icon = dayIcon(day, calendar);
  const active = currentSeason(day, calendar);
  if (!active) {
    return { heading: icon.kind === "ordinary" ? "" : icon.title, source: icon.kind === "ordinary" ? "ordinary" : icon.kind, time: "" };
  }
  const { season, index } = active;
  const time = seasonTime(season, index);
  const seasonName = season.id === "paschal" ? "The Paschal season" : season.name;
  const dayTitle = journeyDay(season, index, calendar).title;
  // "Holy Week" and "Bright Week" already say the season.
  const withSeason = time && !time.endsWith(" Week") && !time.includes("Pascha") ? `${season.name}, ${time}` : time;
  if (isNamedDay(dayTitle, season)) return { heading: dayTitle, source: "journey", time: withSeason };
  if (icon.kind === "feast") return { heading: icon.title, source: "feast", time: withSeason };
  return { heading: seasonName, source: "season", time };
}
