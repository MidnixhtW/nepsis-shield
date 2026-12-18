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
  /** Hex copies of the theme's page, ink and accent in brand.css, for the swatch. */
  colours: ThemeColours;
};

/** The four themes, all dark, Iconostasis first because it is the default. */
export const themeChoices: ThemeChoice[] = [
  { value: "iconostasis", label: "Iconostasis", description: "Gold and wine red on black, like an icon screen by lamplight", colours: { page: "#0E0D0B", ink: "#EDE3CF", accent: "#D9B86A" } },
  { value: "vigil", label: "Vigil", description: "Candle gold on brown-black", colours: { page: "#140F0B", ink: "#E8DFCE", accent: "#E5B443" } },
  { value: "midnight", label: "Midnight", description: "Silver on the deep blue of night", colours: { page: "#0C1322", ink: "#DEE4ED", accent: "#BDC7D1" } },
  { value: "night-watch", label: "Night watch", description: "Red only on pure black, to keep your eyes used to the dark", note: "Lower your brightness too.", colours: { page: "#000000", ink: "#F16555", accent: "#F16555" } },
];

/** A small page in the theme's colours: a line of ink and a dot of its accent. */
export function ThemeSwatch({ colours, size = "small", className }: { colours: ThemeColours; size?: "small" | "large"; className?: string }) {
  return (
    <span aria-hidden className={classes(css.swatch, size === "large" && css.large, className)}>
      <span className={css.half} style={{ background: colours.page }}>
        <span className={css.ink} style={{ background: colours.ink }} />
        <span className={css.accent} style={{ background: colours.accent }} />
      </span>
    </span>
  );
}
