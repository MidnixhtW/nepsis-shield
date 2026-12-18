import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Menu } from "@/components/icons";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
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
import { GoldIcon } from "@/components/app/GoldIcon";

import { unlockPhilokaliaGuide } from "@/lib/philokaliaUnlock";
import { OPEN_HELP_EVENT, OPEN_MENU_EVENT } from "@/lib/appEvents";
import { t } from "@/i18n";
import { classes } from "@/lib/classes";
import css from "./AppHeader.module.css";

// The menu's search index and version line load only when the menu first opens.
const MenuLinks = lazy(() => import("@/components/app/AppMenuLinks"));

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
          <SheetClose asChild>
            <Button type="button" variant="outline" className={css.helpClose}>
              Close
            </Button>
          </SheetClose>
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
        {/* On the other tabs the name shows only from 1120px; below that it is read but not seen. */}
        <span className={classes(css.name, compact ? css.nameWide : css.nameTitle)}>Nepsis Shield</span>
      </Link>

      <div className={css.actions}>
        {/* Reminders, then Help now (the prayer for a hard moment and the crisis line), then the menu: round buttons in
            a thin gold ring. Help keeps its words, so nobody has to guess at a symbol in a hard moment. */}
        <Link to="/settings#prayer-reminders" aria-label="Prayer reminders" className={css.roundButton}>
          <GoldIcon name="bell" className={css.bell} />
        </Link>
        <HelpNowButton />
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button aria-label={t("header.menu")} size="icon" variant="ghost" className={classes(css.roundButton, css.menuButton)}>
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
                  tabIndex={-1}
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
              <Suspense fallback={null}>
                <MenuLinks />
              </Suspense>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
