import * as React from "react";
import { useEffect, useState } from "react";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { useCurrentDay } from "@/hooks/useCurrentDay";
import { useSettings } from "@/hooks/useSettings";
import { liturgicalSeason } from "@/lib/liturgicalSeason";
import { useResponderMode } from "@/lib/responderMode";
import { getStoredItem } from "@/lib/deviceStorage";

/**
 * The ten themes, plus seasonal and seasonal-light: "Follow the Church year", which wears one of the ten by season
 * (see brand.css), light or dark as the phone is set. public/theme-boot.js keeps a copy of these ids for first paint.
 */
export const APP_THEMES = ["seasonal", "seasonal-light", "parchment", "blue-cream", "athos", "paschal", "theophany", "vigil", "dark", "lenten", "midnight", "night-watch"] as const;

/** New installs follow the Church year. */
export const DEFAULT_THEME: AppTheme = "seasonal";

/** Themes with a light background; the rest are dark. */
export const LIGHT_THEMES: readonly string[] = ["parchment", "blue-cream", "athos", "paschal", "theophany", "seasonal-light"];
export type AppTheme = (typeof APP_THEMES)[number];

/** Ids no longer offered, and the theme each one moved to. */
export const RETIRED_THEMES: Record<string, AppTheme> = { "red-dark": "vigil" };

const THEME_STORAGE_KEY = "ortho-companion:tactical-appearance";
/** The last season seen, so public/theme-boot.js can paint the Church year's theme before the app loads. */
const BOOT_SEASON_KEY = "nepsis:boot-season";

function moveRetiredTheme() {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    const next = stored ? RETIRED_THEMES[stored] : undefined;
    if (!stored || !next) return;
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
    document.documentElement.classList.remove(stored);
  } catch {
    // Without storage there is no saved theme to move.
  }
}

/** Set when the person picks a palette. Until then the Church Year theme follows the phone's light or dark mode. */
export const THEME_CHOSEN_KEY = "nepsis:theme-chosen";
const LIGHT_QUERY = "(prefers-color-scheme: light)";

export function systemChurchYearTheme(): AppTheme {
  return typeof window !== "undefined" && window.matchMedia?.(LIGHT_QUERY).matches ? "seasonal-light" : "seasonal";
}

/** True while nobody has picked a palette: the Church Year theme, light or dark as the phone is. */
export function followsSystemAppearance(theme: string | undefined) {
  if (getStoredItem<boolean>(THEME_CHOSEN_KEY)) return false;
  return !theme || theme === "seasonal" || theme === "seasonal-light";
}

function SystemAppearanceSync() {
  const { theme, setTheme } = useTheme();
  useEffect(() => {
    if (!followsSystemAppearance(theme)) return;
    const query = window.matchMedia?.(LIGHT_QUERY);
    const apply = () => {
      const next = systemChurchYearTheme();
      if (next !== theme) setTheme(next);
    };
    apply();
    query?.addEventListener?.("change", apply);
    return () => query?.removeEventListener?.("change", apply);
  }, [theme, setTheme]);
  return null;
}

function ThemeClassSync() {
  const { theme } = useTheme();

  // Dark themes also need the "dark" class (brand.css and component styles read it). next-themes rewrites the class
  // list when the theme changes, which can drop it, so put it back whenever the classes change. The browser and
  // Android status bar take the page colour, read again whenever the theme or the season changes it.
  useEffect(() => {
    const root = document.documentElement;
    // The boot screen's colours are done with once the app is drawing.
    delete root.dataset.boot;
    const shouldBeDark = !!theme && !LIGHT_THEMES.includes(theme);
    let frame = 0;
    const paintBar = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const page = getComputedStyle(root).getPropertyValue("--page").trim();
        if (!page) return;
        for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
          if (meta.content !== `hsl(${page})`) meta.content = `hsl(${page})`;
        }
      });
    };
    const sync = () => {
      if (root.classList.contains("dark") !== shouldBeDark) root.classList.toggle("dark", shouldBeDark);
      paintBar();
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class", "data-season"] });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [theme]);

  return null;
}

// The Church Year theme reads the season and the service role from <html data-season data-role>.
// Both are kept current here (the season changes at midnight, the role whenever it is changed).
/** The light of the hour: dawn, day, evening (the lamp-lighting of Vespers) and night. */
export function hourLight(date: Date) {
  const hour = date.getHours();
  if (hour >= 4 && hour < 8) return "dawn";
  if (hour >= 8 && hour < 17) return "day";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}

function SeasonalThemeSync() {
  const today = useCurrentDay();
  const { settings } = useSettings();
  const [role] = useResponderMode();
  const season = liturgicalSeason(today, settings.calendarMode);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.season = season;
    try {
      window.localStorage.setItem(BOOT_SEASON_KEY, season);
    } catch {
      // The next first paint shows the season's usual theme a moment late.
    }
    if (role === "civilian") delete root.dataset.role;
    else root.dataset.role = role;
  }, [season, role]);

  return null;
}

/**
 * The theme public/theme-boot.js already put on the page. While nobody has picked a palette that is the Church Year
 * theme in the phone's light or dark, so a light phone never opens on the dark default for a frame. A saved Church
 * Year id from the other appearance is corrected before next-themes reads it, for the same reason.
 */
function bootTheme(): AppTheme {
  const system = systemChurchYearTheme();
  try {
    if (getStoredItem<boolean>(THEME_CHOSEN_KEY)) return DEFAULT_THEME;
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if ((stored === "seasonal" || stored === "seasonal-light") && stored !== system) {
      window.localStorage.setItem(THEME_STORAGE_KEY, system);
    }
  } catch {
    // Without storage next-themes has nothing saved and starts from the theme returned here.
  }
  return system;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Before next-themes reads the saved theme, so a retired id never reaches it.
  useState(moveRetiredTheme);
  const [startTheme] = useState(bootTheme);
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme={startTheme}
      enableSystem={false}
      enableColorScheme={false}
      disableTransitionOnChange
      storageKey={THEME_STORAGE_KEY}
      themes={[...APP_THEMES]}
    >
      <ThemeClassSync />
      <SystemAppearanceSync />
      <SeasonalThemeSync />
      {children}
    </NextThemesProvider>
  );
}
