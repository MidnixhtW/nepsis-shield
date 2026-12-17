import { classes } from "@/lib/classes";
import type { AppTheme } from "@/components/app/ThemeProvider";
import css from "./ThemeSwatch.module.css";

export type ThemeColours = { page: string; ink: string; accent: string };

export type ThemeChoice = {
  value: AppTheme;
  label: string;
  description: string;
  /** A second line under the description, for advice the theme cannot carry out itself. */
  note?: string;
  light: boolean;
  /** Hex copies of the theme's page, ink and accent in brand.css, for the swatch. */
  colours: ThemeColours;
};

/** The ten themes, light first. "Follow the Church year" sits above them wherever they are offered. */
export const themeChoices: ThemeChoice[] = [
  { value: "parchment", label: "Parchment", description: "Black ink and cinnabar on warm paper", light: true, colours: { page: "#F3EFE7", ink: "#1A1714", accent: "#A12517" } },
  { value: "blue-cream", label: "Gesso and lapis", description: "Lapis blue and ochre on the white ground of an icon", light: true, colours: { page: "#F8F6F2", ink: "#141D34", accent: "#1F3D84" } },
  { value: "athos", label: "Athos stone", description: "Charcoal and beeswax on cool grey stone", light: true, colours: { page: "#D8DBDE", ink: "#16191D", accent: "#6C4C13" } },
  { value: "paschal", label: "Paschal", description: "White, gold and red", light: true, colours: { page: "#FFFFFF", ink: "#141414", accent: "#B61621" } },
  { value: "theophany", label: "Theophany", description: "The pale blue-green of the Jordan, and white", light: true, colours: { page: "#DEECED", ink: "#0F232A", accent: "#165564" } },
  { value: "vigil", label: "Vigil", description: "Candle gold on brown-black", light: false, colours: { page: "#140F0B", ink: "#E8DFCE", accent: "#E5B443" } },
  { value: "dark", label: "Olive and brass", description: "Olive drab and brass, matched to the shield", light: false, colours: { page: "#1A1C12", ink: "#E5E3D1", accent: "#CEA850" } },
  { value: "lenten", label: "Lenten", description: "The violet-black of Lenten vestments", light: false, colours: { page: "#150F1A", ink: "#E0DAE7", accent: "#C2A0DA" } },
  { value: "midnight", label: "Midnight", description: "Silver on the deep blue of night", light: false, colours: { page: "#0C1322", ink: "#DEE4ED", accent: "#BDC7D1" } },
  { value: "night-watch", label: "Night watch (red only)", description: "Keeps your eyes adjusted to the dark", note: "Lower your brightness too.", light: false, colours: { page: "#000000", ink: "#F16555", accent: "#F16555" } },
];

export const CHURCH_YEAR_LABEL = "Follow the Church year";
export const CHURCH_YEAR_DESCRIPTION = "Changes with the season, light or dark as your phone is set";

const parchment = themeChoices[0].colours;
const vigil = themeChoices[5].colours;

/**
 * A small page in the theme's colours: a line of ink and a dot of its accent. With no colours it shows Parchment and
 * Vigil side by side, for "Follow the Church year".
 */
export function ThemeSwatch({ colours, size = "small", className }: { colours?: ThemeColours; size?: "small" | "large"; className?: string }) {
  const halves = colours ? [colours] : [parchment, vigil];
  return (
    <span aria-hidden className={classes(css.swatch, size === "large" && css.large, className)}>
      {halves.map((half, index) => (
        <span key={index} className={css.half} style={{ background: half.page }}>
          <span className={css.ink} style={{ background: half.ink }} />
          <span className={css.accent} style={{ background: half.accent }} />
        </span>
      ))}
    </span>
  );
}
