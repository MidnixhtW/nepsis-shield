import { type ReactNode, useEffect, useRef, useState } from "react";
import { Menu, Search } from "@/components/icons";
import { Link, useNavigate } from "react-router";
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
import { GroundMeNow } from "@/components/app/GroundMeNow";
import { NeedHelpNow } from "@/components/app/NeedHelpNow";
import { ProtectionPsalm } from "@/components/app/ProtectionPsalm";
import { BrandMark } from "@/components/app/BrandMark";
import { START_TUTORIAL_EVENT } from "@/components/app/QuickStartDialog";
import { ThemeToggle } from "@/components/app/ThemeToggle";

import { unlockPhilokaliaGuide } from "@/lib/philokaliaUnlock";
import { OPEN_HELP_EVENT, OPEN_MENU_EVENT } from "@/lib/appEvents";
import { searchDestinations } from "@/lib/destinations";
import { CURRENT_VERSION } from "@/lib/releaseInfo";
import { useSettings } from "@/hooks/useSettings";
import { currentSeason } from "@/lib/fastingSeasons";
import { liturgicalSeason, SEASON_LABELS } from "@/lib/liturgicalSeason";
import { SeasonRibbon } from "@/components/app/SeasonRibbon";
import { toast } from "sonner";
import { t } from "@/i18n";
import css from "./AppHeader.module.css";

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

// Where the Church year stands, behind the season's ribbon: "Nativity Fast, day 29 of 40".
function SeasonLine() {
  const { settings } = useSettings();
  const today = new Date();
  const active = currentSeason(today, settings.calendarMode);
  const line = active
    ? `${active.season.name}, day ${active.index + 1} of ${active.season.length}`
    : SEASON_LABELS[liturgicalSeason(today, settings.calendarMode)];
  return (
    <p className={css.season}>
      <SeasonRibbon />
      <span className={css.seasonLine}>{line}</span>
    </p>
  );
}

// The menu: a "Go to" search across every part of the app, then a few places that are not in the tab bar.
function MenuLinks() {
  const [query, setQuery] = useState("");
  const results = searchDestinations(query);

  return (
    <div className={css.links}>
      <div className={css.search}>
        <Search aria-hidden className={css.searchIcon} />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Go to… Compline, Creed, groups"
          aria-label="Go to a part of the app"
          className={css.searchInput}
        />
      </div>

      {query.trim() ? (
        <MenuSection title={results.length ? `Found ${results.length}` : "Nothing found"}>
          {results.length ? (
            results.slice(0, 12).map((destination) => (
              <MenuLink key={destination.to} to={destination.to} label={destination.label} description={destination.area} />
            ))
          ) : (
            <p className={css.empty}>Try another word, such as prayer, fast, saints or Bible.</p>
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

          <MenuSection title="Help">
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

// Always-visible entry to the "Need help now?" choices, so nobody has to scroll Today to find them.
function HelpNowButton() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_HELP_EVENT, show);
    return () => window.removeEventListener(OPEN_HELP_EVENT, show);
  }, []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          aria-label={t("header.help.aria")}
          className={css.helpButton}
        >
          {t("header.help")}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className={`${css.panel} ${css.helpPanel}`}>
        {/* The card below shows the same heading, so the panel title is for screen readers only. */}
        <SheetHeader className="sr-only">
          <SheetTitle>Need help now?</SheetTitle>
          <SheetDescription>Choose what is happening. One small step, then the next.</SheetDescription>
        </SheetHeader>
        <div className={css.helpBody}>
          <NeedHelpNow onChoose={() => setOpen(false)} />
          <Accordion type="single" collapsible className={css.helpAccordion}>
            <AccordionItem value="ground">
              <AccordionTrigger>Ground me now, guided reset</AccordionTrigger>
              <AccordionContent><GroundMeNow /></AccordionContent>
            </AccordionItem>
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
      toast.success("Philokalia Guide opened.");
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
        {/* The 60-second reset and the crisis line live inside Help, so the header holds two buttons. */}
        <HelpNowButton />
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button aria-label={t("header.menu")} size="icon" variant="ghost" className={css.menuButton}>
              <Menu className={css.barIcon} />
              <span className="sr-only">{t("header.menu")}</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className={`${css.panel} ${css.menuPanel}`}>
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
