import { useEffect, useState } from "react";
import { Check, ChevronDown, Palette } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { DEFAULT_THEME, THEME_CHOSEN_KEY, followsSystemAppearance, systemChurchYearTheme, type AppTheme } from "@/components/app/ThemeProvider";
import { removeStoredItem, setStoredItem } from "@/lib/deviceStorage";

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
    <span aria-hidden className="grid h-4 w-4 shrink-0 place-items-center rounded-full border border-foreground/25" style={{ background: colors[0] }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: colors[1] }} />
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
          className={cn(
            "border border-input bg-transparent text-foreground hover:bg-hover",
            variant === "icon"
              ? "h-10 w-10 rounded-md"
              : "h-11 w-full justify-between rounded-md px-3 font-semibold",
          )}
          aria-label={`Theme: ${activeLabel}. Choose appearance.`}
          title={`Theme: ${activeLabel}`}
        >
          <span className={cn("flex min-w-0 items-center", variant === "icon" && "justify-center")}>
            <Palette className={cn("h-[18px] w-[18px]", variant === "row" && "mr-2 shrink-0 text-muted-foreground")} />
            {variant === "row" ? <span className="truncate">{activeLabel}</span> : null}
          </span>
          {variant === "row" ? <ChevronDown className="ml-2 h-4 w-4 shrink-0 text-muted-foreground" /> : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-[var(--radix-dropdown-menu-content-available-height)] w-64 overflow-y-auto border-border bg-popover p-1.5">
        <DropdownMenuLabel className="px-2 py-2 text-sm font-semibold">Theme</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="gap-3 rounded-sm px-2.5 py-2.5 focus:bg-hover focus:text-foreground"
          onSelect={() => {
            removeStoredItem(THEME_CHOSEN_KEY);
            setAuto(true);
            setTheme(systemChurchYearTheme());
          }}
        >
          <span aria-hidden className="flex h-4 w-4 shrink-0 overflow-hidden rounded-full border border-foreground/25">
            <span className="h-full w-1/2" style={{ background: "#10110E" }} />
            <span className="h-full w-1/2" style={{ background: "#F5F3EF" }} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold leading-tight">Match my phone</span>
            <span className="mt-0.5 block text-xs leading-tight text-muted-foreground">Day or Night, as your phone is set</span>
          </span>
          <Check className={cn("h-4 w-4 shrink-0 text-foreground", auto ? "opacity-100" : "opacity-0")} />
        </DropdownMenuItem>
        {themes.map((option) => {
          const selected = !auto && option.value === activeTheme;

          return (
            <DropdownMenuItem
              key={option.value}
              className="gap-3 rounded-sm px-2.5 py-2.5 focus:bg-hover focus:text-foreground"
              onSelect={() => {
                setStoredItem(THEME_CHOSEN_KEY, true);
                setAuto(false);
                setTheme(option.value);
              }}
            >
              <Swatch colors={option.swatch} />

              <span className="min-w-0 flex-1">
                <span className="block font-semibold leading-tight">{option.label}</span>
                <span className="mt-0.5 block text-xs leading-tight text-muted-foreground">{option.description}</span>
                {/* A page cannot dim the screen itself, so Night watch asks for it. */}
                {option.note ? <span className="mt-0.5 block text-xs leading-tight text-foreground">{option.note}</span> : null}
              </span>
              <Check className={cn("h-4 w-4 shrink-0 text-foreground", selected ? "opacity-100" : "opacity-0")} />
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
