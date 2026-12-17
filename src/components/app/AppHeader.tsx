import { type ReactNode, useEffect, useRef, useState } from "react";
import { Menu, Search } from "@/components/icons";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { NeedHelpNow } from "@/components/app/NeedHelpNow";
import { ProtectionPsalm } from "@/components/app/ProtectionPsalm";
import { BrandMark } from "@/components/app/BrandMark";
import { ThemeToggle } from "@/components/app/ThemeToggle";

import { unlockPhilokaliaGuide } from "@/lib/philokaliaUnlock";
import { OPEN_HELP_EVENT, OPEN_MENU_EVENT } from "@/lib/appEvents";
import { searchIndex, useSearchIndex } from "@/lib/prayerSearch";
import { CURRENT_VERSION } from "@/lib/releaseInfo";
import { useSettings } from "@/hooks/useSettings";
import { currentSeason } from "@/lib/fastingSeasons";
import { seasonTimeLine } from "@/lib/dayIcon";
import { liturgicalSeason, SEASON_LABELS } from "@/lib/liturgicalSeason";
import { SeasonRibbon } from "@/components/app/SeasonRibbon";
import { t } from "@/i18n";
import css from "./AppHeader.module.css";

// Written out so the setup screens stay out of the first download; the type keeps it equal to the one in QuickStartDialog.
const START_TUTORIAL_EVENT: typeof import("@/components/app/QuickStartDialog").START_TUTORIAL_EVENT = "nepsis:start-tutorial";

function startTutorial() {
  window.dispatchEvent(new Event(START_TUTORIAL_EVENT));
}

function MenuLink({ to, label, description }: { to: string; label: string; description?: string }) {
  return (
    <SheetClose asChild>
      <Link to={to} className={css.row}>
        <span className={css.rowText}>
          <span className={css.rowLabel}>{label}</span>
          {description ? <span className={css.rowMeta}>{description}</span> : null}
        </span>
      </Link>
    </SheetClose>
  );
}

function MenuSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={css.section}>
      <h3 className={css.sectionTitle}>
        {title}
      </h3>
      <div className={css.sectionBody}>{children}</div>
    </section>
  );
}

// Where the Church year stands, behind the season's ribbon: "Nativity Fast, fifth week". Nothing on an ordinary day.
function SeasonLine() {
  const { settings } = useSettings();
  const today = new Date();
  const active = currentSeason(today, settings.calendarMode);
  const line = active
    ? seasonTimeLine(today, settings.calendarMode)
    : SEASON_LABELS[liturgicalSeason(today, settings.calendarMode)];
  if (!line) return null;
  return (
    <p className={css.season}>
      <SeasonRibbon />
      <span className={css.seasonLine}>{line}</span>
    </p>
  );
}

// The menu: a search across every part of the app and its prayers (the same one as on Pray), then a few places that
// are not in the tab bar. It shows at every width, so the app-wide search is there on a desktop too.
function MenuLinks() {
  const [query, setQuery] = useState("");
  const { entries, load } = useSearchIndex();
  const { settings } = useSettings();
  const results = searchIndex(entries, query, { westernRite: settings.westernRite });
  const count = results.length === 1 ? "1 result" : `${results.length} results`;

  return (
    <div className={css.links}>
      <div className={css.search}>
        <Search aria-hidden className={css.searchIcon} />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={load}
          placeholder="Find a prayer or page"
          aria-label="Find a prayer or a part of the app"
          className={css.searchInput}
        />
      </div>
      <p aria-live="polite" className="sr-only">{query.trim() ? (results.length ? count : "No results") : ""}</p>

      {query.trim() ? (
        <MenuSection title={results.length ? `Found ${results.length}` : "Nothing found"}>
          {results.length ? (
            results.map((entry) => <MenuLink key={entry.id} to={entry.to} label={entry.title} description={entry.where} />)
          ) : (
            <>
              <p className={css.empty}>Try another word, such as prayer, fast or Bible, or look here.</p>
              <MenuLink to="/saints" label="Search the saints" description="Lives and patron saints" />
              <MenuLink to="/field-manual" label="Search the Life and service guide" description="Prayers for duty, stress, grief and more" />
            </>
          )}
        </MenuSection>
      ) : (
        <>
          {/* Everything else has one home in the tabs: prayer in Pray, your own lists and Settings in Me. */}
          <MenuSection title="Church year">
            <SeasonLine />
          </MenuSection>

          <MenuSection title="Appearance">
            <div className={css.inset}>
              <ThemeToggle variant="row" />
            </div>
          </MenuSection>

          <MenuSection title="Getting started">
            <SheetClose asChild>
              <button type="button" className={`${css.row} ${css.rowButton}`} onClick={startTutorial}>
                <span className={css.rowText}>
                  <span className={css.rowLabelQuiet}>Take the tour again</span>
                  <span className={`${css.rowMeta} ${css.rowMetaTight}`}>Replay first-time setup</span>
                </span>
              </button>
            </SheetClose>
          </MenuSection>
        </>
      )}

      <p className={css.version}>
        Version {CURRENT_VERSION}
      </p>
    </div>
  );
}

// Radix starts on the first button, which skips the 988 line above it. Start on the card's heading instead, so the
// crisis line is the first thing read and the next thing tabbed to.
function startAtTop(event: Event) {
  const panel = event.currentTarget as HTMLElement | null;
  const heading = panel?.querySelector<HTMLElement>(`.${css.helpBody} h2`);
  if (!heading) return;
  event.preventDefault();
  heading.tabIndex = -1;
  heading.focus();
}

// A choice in a sheet can open another page, which moves focus to that page's title (RouteMetaSync). Leave it there
// rather than sending it back to the header button.
function keepPageFocus(event: Event) {
  const active = document.activeElement;
  if (active && active !== document.body && active.isConnected && !active.closest('[role="dialog"]')) event.preventDefault();
}

// Always-visible entry to the "Need help now" choices, so nobody has to scroll Today to find them.
function HelpNowButton() {
  const [open, setOpen] = useState(false);
  const [psalm, setPsalm] = useState("");
  const [params, setParams] = useSearchParams();
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_HELP_EVENT, show);
    return () => window.removeEventListener(OPEN_HELP_EVENT, show);
  }, []);
  // ?help=psalm-90 (from the prayer search) opens this panel with Psalm 90 shown, then leaves the address as it was.
  const helpParam = params.get("help");
  useEffect(() => {
    if (helpParam !== "psalm-90") return;
    setOpen(true);
    setPsalm("psalm");
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete("help");
        return next;
      },
      { replace: true },
    );
  }, [helpParam, setParams]);

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setPsalm("");
      }}
    >
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          className={css.helpButton}
        >
          {t("header.help")}
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className={`${css.panel} ${css.helpPanel}`}
        onOpenAutoFocus={startAtTop}
        onCloseAutoFocus={keepPageFocus}
      >
        {/* The card below holds the panel's title; the description is for screen readers only. */}
        <SheetHeader className="sr-only">
          <SheetDescription>Choose what is happening.</SheetDescription>
        </SheetHeader>
        <div className={css.helpBody}>
          <NeedHelpNow
            onChoose={() => {
              setOpen(false);
              setPsalm("");
            }}
          />
          <Accordion type="single" collapsible value={psalm} onValueChange={setPsalm} className={css.helpAccordion}>
            <AccordionItem value="psalm" className={css.lastItem}>
              <AccordionTrigger>Psalm 90, prayer of protection</AccordionTrigger>
              <AccordionContent><ProtectionPsalm /></AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </SheetContent>
    </Sheet>
  );
}

/** compact: the slim bar on every tab but Today, with the mark alone. */
export function AppHeader({ compact = false }: { compact?: boolean }) {
  const navigate = useNavigate();
  const secretTaps = useRef<number[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const show = () => setMenuOpen(true);
    window.addEventListener(OPEN_MENU_EVENT, show);
    return () => window.removeEventListener(OPEN_MENU_EVENT, show);
  }, []);

  function handleSecretTap() {
    const now = Date.now();
    secretTaps.current = [...secretTaps.current.filter((tap) => now - tap < 5000), now];

    if (secretTaps.current.length >= 7) {
      secretTaps.current = [];
      unlockPhilokaliaGuide();
      navigate("/philokalia");
    }
  }

  return (
    <header className={css.header}>
      <Link to="/today" className={css.home}>
        <BrandMark detail="simple" className={css.mark} />
        <span className="sr-only">{compact ? "Nepsis Shield, go to Today" : ""}</span>
        <span className={css.name} hidden={compact}>
          Nepsis Shield
        </span>
      </Link>

      <div className={css.actions}>
        {/* The prayer for a hard moment and the crisis line live inside Help, so the header holds two buttons. */}
        <HelpNowButton />
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button aria-label={t("header.menu")} size="icon" variant="ghost" className={css.menuButton}>
              <Menu className={css.barIcon} />
              <span className="sr-only">{t("header.menu")}</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className={`${css.panel} ${css.menuPanel}`} onCloseAutoFocus={keepPageFocus}>
            <SheetHeader className={css.menuHeader}>
              <SheetTitle>
                {/* Seven taps on the name open the Philokalia Guide. */}
                <button
                  type="button"
                  className={css.brandButton}
                  onClick={handleSecretTap}
                >
                  <BrandMark detail="simple" className={css.mark} />
                  <span>Nepsis Shield</span>
                </button>
              </SheetTitle>
              {/* Radix requires a description. */}
              <SheetDescription className="sr-only">Menu</SheetDescription>
            </SheetHeader>
            <div className={css.menuBody}>
              <MenuLinks />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
