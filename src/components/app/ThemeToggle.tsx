import { useEffect, useState } from "react";
import { Check, ChevronDown, Sun } from "@/components/icons";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import itemCss from "@/components/ui/dropdown-menu.module.css";
import { classes } from "@/lib/classes";
import { DEFAULT_THEME, THEME_CHOSEN_KEY, followsSystemAppearance, systemChurchYearTheme, type AppTheme } from "@/components/app/ThemeProvider";
import { removeStoredItem, setStoredItem } from "@/lib/deviceStorage";
import css from "./ThemeToggle.module.css";

/**
 * The picker's choices after "Match my phone". Older ids (blue-cream, paschal, lenten) still render, as Day or Night,
 * for anyone who chose them, but are no longer offered. `swatch` is the page colour and the colour of its actions.
 */
export const themeOptions: Array<{
  value: AppTheme;
  label: string;
  description: string;
  /** A second line under the description, for advice the theme cannot carry out itself. */
  note?: string;
  swatch: [string, string];
}> = [
  { value: "parchment", label: "Day", description: "Ink on a light page, for daylight and sun", swatch: ["#F5F3EF", "#A52F1D"] },
  { value: "midnight", label: "Night", description: "Light text on olive black, for after dark", swatch: ["#10110E", "#DE6F5E"] },
  { value: "dark", label: "Olive & Brass", description: "Olive and brass, matched to the shield", swatch: ["#13150F", "#C7A560"] },
  { value: "red-dark", label: "Black & Red", description: "Near-white text on black, with red", swatch: ["#080808", "#E86471"] },
  { value: "night-watch", label: "Night watch (red only)", description: "Keeps your eyes adjusted to the dark", note: "Lower your brightness too.", swatch: ["#000000", "#F16555"] },
];

/** Legacy ids show as the choice whose look they now take. */
const SHOWN_AS: Partial<Record<AppTheme, AppTheme>> = { "blue-cream": "parchment", paschal: "parchment", lenten: "midnight" };

function Swatch({ colors }: { colors: [string, string] }) {
  return (
    <span aria-hidden className={css.swatch} style={{ background: colors[0] }}>
      <span className={css.swatchDot} style={{ background: colors[1] }} />
    </span>
  );
}

const themes = themeOptions;

export function ThemeToggle({
  variant = "icon",
}: {
  variant?: "icon" | "row";
}) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const shown = theme ? SHOWN_AS[theme as AppTheme] ?? theme : undefined;
  const activeTheme = mounted && themes.some((option) => option.value === shown)
    ? (shown as AppTheme)
    : DEFAULT_THEME;
  // "Match my phone" is the default: Day or Night as the phone is set, with the season shown by the ribbon. A stored
  // "seasonal" or "seasonal-light" chosen before the picker was reduced reads as Match my phone too.
  const [auto, setAuto] = useState(false);
  useEffect(() => setAuto(followsSystemAppearance(theme) || theme === "seasonal" || theme === "seasonal-light"), [theme]);
  const activeLabel = auto ? "Match my phone" : themes.find((option) => option.value === activeTheme)?.label ?? "Match my phone";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          size={variant === "icon" ? "icon" : "default"}
          variant="ghost"
          className={classes(css.trigger, variant === "icon" ? css.triggerIcon : css.triggerRow)}
          aria-label={`Theme: ${activeLabel}. Choose appearance.`}
          title={`Theme: ${activeLabel}`}
        >
          <span className={css.triggerLabel}>
            {/* Icon-only on the slim variant; the row says the theme in words. */}
            {variant === "row" ? <span className={css.current}>{activeLabel}</span> : <Sun className={css.themeGlyph} />}
          </span>
          {variant === "row" ? <ChevronDown className={css.chevron} /> : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={css.menu}>
        <DropdownMenuLabel className={css.menuLabel}>Theme</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {/* One choice at a time, so screen readers hear each theme as checked or not, not only see the tick. */}
        <DropdownMenuPrimitive.RadioGroup value={auto ? "auto" : activeTheme} aria-label="Theme">
        <DropdownMenuPrimitive.RadioItem
          value="auto"
          className={classes(itemCss.item, css.choice)}
          onSelect={() => {
            removeStoredItem(THEME_CHOSEN_KEY);
            setAuto(true);
            setTheme(systemChurchYearTheme());
          }}
        >
          <span aria-hidden className={css.splitSwatch}>
            <span className={css.splitHalf} style={{ background: "#10110E" }} />
            <span className={css.splitHalf} style={{ background: "#F5F3EF" }} />
          </span>
          <span className={css.choiceText}>
            <span className={css.choiceName}>Match my phone</span>
            <span className={css.choiceDescription}>Day or Night, as your phone is set</span>
          </span>
          <Check aria-hidden className={classes(css.check, auto && css.checkOn)} />
        </DropdownMenuPrimitive.RadioItem>
        {themes.map((option) => {
          const selected = !auto && option.value === activeTheme;

          return (
            <DropdownMenuPrimitive.RadioItem
              key={option.value}
              value={option.value}
              className={classes(itemCss.item, css.choice)}
              onSelect={() => {
                setStoredItem(THEME_CHOSEN_KEY, true);
                setAuto(false);
                setTheme(option.value);
              }}
            >
              <Swatch colors={option.swatch} />

              <span className={css.choiceText}>
                <span className={css.choiceName}>{option.label}</span>
                <span className={css.choiceDescription}>{option.description}</span>
                {/* A page cannot dim the screen itself, so Night watch asks for it. */}
                {option.note ? <span className={css.choiceNote}>{option.note}</span> : null}
              </span>
              <Check aria-hidden className={classes(css.check, selected && css.checkOn)} />
            </DropdownMenuPrimitive.RadioItem>
          );
        })}
        </DropdownMenuPrimitive.RadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
