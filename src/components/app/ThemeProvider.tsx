import * as React from "react";
import { useEffect, useState } from "react";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { useCurrentDay } from "@/hooks/useCurrentDay";
import { useSettings } from "@/hooks/useSettings";
import { liturgicalSeason } from "@/lib/liturgicalSeason";
import { useResponderMode } from "@/lib/responderMode";

/**
 * The four themes, all dark. Iconostasis (black, gold and wine) is the default. public/theme-boot.js keeps a copy of
 * these ids for first paint.
 */
export const APP_THEMES = ["iconostasis", "vigil", "midnight", "night-watch"] as const;
export type AppTheme = (typeof APP_THEMES)[number];

/** New installs open on Iconostasis. */
export const DEFAULT_THEME: AppTheme = "iconostasis";

/** Every theme is dark now; kept so older callers that ask which themes are light get an empty list. */
export const LIGHT_THEMES: readonly string[] = [];

/**
 * Ids no longer offered, and the theme each one moved to. The light themes, Olive and brass ("dark"), Lenten and
 * Follow the Church year ("seasonal", "seasonal-light") all moved to Iconostasis when the app went dark only.
 */
export const RETIRED_THEMES: Record<string, AppTheme> = {
  "red-dark": "vigil",
  parchment: "iconostasis",
  "blue-cream": "iconostasis",
  athos: "iconostasis",
  paschal: "iconostasis",
  theophany: "iconostasis",
  "seasonal-light": "iconostasis",
  seasonal: "iconostasis",
  dark: "iconostasis",
  lenten: "iconostasis",
};

const THEME_STORAGE_KEY = "ortho-companion:tactical-appearance";
/** The last season seen, for the season ribbon colour at first paint (public/theme-boot.js). */
const BOOT_SEASON_KEY = "nepsis:boot-season";

function moveRetiredTheme() {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    const next = stored ? RETIRED_THEMES[stored] : undefined;
    if (!stored || !next) return;
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
    // "dark" is also the class every theme wears, so it stays.
    if (stored !== "dark") document.documentElement.classList.remove(stored);
  } catch {
    // Without storage there is no saved theme to move.
  }
}

/** Set when the person picks a theme in setup or Settings. */
export const THEME_CHOSEN_KEY = "nepsis:theme-chosen";

function ThemeClassSync() {
  const { theme } = useTheme();

  // Every theme wears the "dark" class (brand.css and component styles read it). next-themes rewrites the class list
  // when the theme changes, which can drop it, so put it back whenever the classes change. The browser and Android
  // status bar take the page colour, read again whenever the theme changes it.
  useEffect(() => {
    const root = document.documentElement;
    // The boot screen's colours are done with once the app is drawing.
    delete root.dataset.boot;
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
      if (!root.classList.contains("dark")) root.classList.add("dark");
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

// The season ribbon and role styles read the season and the service role from <html data-season data-role>.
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
      // The next first paint shows the season ribbon a moment late.
    }
    if (role === "civilian") delete root.dataset.role;
    else root.dataset.role = role;
  }, [season, role]);

  return null;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Before next-themes reads the saved theme, so a retired id never reaches it.
  useState(moveRetiredTheme);
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme={DEFAULT_THEME}
      enableSystem={false}
      enableColorScheme={false}
      disableTransitionOnChange
      storageKey={THEME_STORAGE_KEY}
      themes={[...APP_THEMES]}
    >
      <ThemeClassSync />
      <SeasonalThemeSync />
      {children}
    </NextThemesProvider>
  );
}
