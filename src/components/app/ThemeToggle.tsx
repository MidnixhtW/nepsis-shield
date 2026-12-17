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
import { CHURCH_YEAR_DESCRIPTION, CHURCH_YEAR_LABEL, ThemeSwatch, themeChoices, type ThemeChoice } from "@/components/app/ThemeSwatch";
import { removeStoredItem, setStoredItem } from "@/lib/deviceStorage";
import css from "./ThemeToggle.module.css";

/** The ten themes, after "Follow the Church year". Kept under this name for older imports. */
export const themeOptions: ThemeChoice[] = themeChoices;

const themes = themeOptions;

export function ThemeToggle({
  variant = "icon",
}: {
  variant?: "icon" | "row";
}) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const activeTheme = mounted && themes.some((option) => option.value === theme)
    ? (theme as AppTheme)
    : DEFAULT_THEME;
  // "Follow the Church year" is the default: one of the ten by season, light or dark as the phone is set.
  const [auto, setAuto] = useState(false);
  useEffect(() => setAuto(followsSystemAppearance(theme) || theme === "seasonal" || theme === "seasonal-light"), [theme]);
  const activeLabel = auto ? CHURCH_YEAR_LABEL : themes.find((option) => option.value === activeTheme)?.label ?? CHURCH_YEAR_LABEL;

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
          <ThemeSwatch />
          <span className={css.choiceText}>
            <span className={css.choiceName}>{CHURCH_YEAR_LABEL}</span>
            <span className={css.choiceDescription}>{CHURCH_YEAR_DESCRIPTION}</span>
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
              <ThemeSwatch colours={option.colours} />

              <span className={css.choiceText}>
                <span className={css.choiceName}>{option.label}</span>
                <span className={css.choiceDescription}>
                  {option.description}
                  {/* The note is a second sentence, so a screen reader hears a full stop between them. */}
                  {option.note ? <span className="sr-only">.</span> : null}
                </span>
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
