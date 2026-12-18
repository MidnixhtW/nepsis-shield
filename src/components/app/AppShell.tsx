import { type ReactNode, useMemo } from "react";
import { GoldIcon, type GoldIconName } from "@/components/app/GoldIcon";
import { classes } from "@/lib/classes";
import { enterTab, leaveTab } from "@/lib/tabScroll";
import { Link, useLocation, useNavigate } from "react-router";
import { ReadAloudBar } from "@/components/app/ReadAloudBar";
import { useReadAloud } from "@/lib/readAloud";
import { t, type MessageKey } from "@/i18n";
import css from "./AppShell.module.css";

export type AppSection = "today" | "pray" | "read" | "learn" | "me";

type SectionItem = [AppSection, { label: MessageKey; icon: GoldIconName; aria: MessageKey }];

// The gold icons painted for the app: a church for Today, the censer for Pray, the Gospel book for Read, an open book
// for Learn and a person for Me, your own rule, names and journal.
const sectionMeta: Record<AppSection, SectionItem[1]> = {
  today: { label: "nav.today", icon: "church", aria: "nav.today.aria" },
  pray: { label: "nav.pray", icon: "censer", aria: "nav.pray.aria" },
  read: { label: "nav.read", icon: "gospel", aria: "nav.read.aria" },
  learn: { label: "nav.learn", icon: "open-book", aria: "nav.learn.aria" },
  me: { label: "nav.me", icon: "person", aria: "nav.me.aria" },
};

function ShellNavigation({
  section,
  items,
  onSectionChange,
  desktop = false,
}: {
  section: AppSection;
  items: SectionItem[];
  onSectionChange: (section: AppSection) => void;
  desktop?: boolean;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <nav
      aria-label={desktop ? t("nav.primary") : t("nav.primaryMobile")}
      className={classes(css.nav, desktop && css.navDesktop)}
    >
      {items.map(([key, meta]) => {
        const current = key === section;
        return (
          <Link
            key={key}
            to={`/${key}`}
            aria-label={t(meta.aria)}
            aria-current={current ? "page" : undefined}
            className={css.tab}
            onClick={(event) => {
              // Let the browser handle a new tab or window.
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              // Tapping the tab already open goes back to its first screen, or to the top of it if already there,
              // the way native tab bars behave.
              if (current) {
                const atRoot = location.pathname === `/${key}` && !location.search;
                if (atRoot) window.scrollTo({ top: 0, left: 0, behavior: "auto" });
                else navigate(`/${key}`);
                return;
              }
              leaveTab(section);
              enterTab(key);
              onSectionChange(key);
            }}
          >
            <span className={css.tabBody}>
              <GoldIcon name={meta.icon} className={css.tabIcon} />
              <span className={css.tabLabel}>
                {t(meta.label)}
              </span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({
  header,
  section,
  onSectionChange,
  children,
  pageHasMain = false,
}: {
  header?: ReactNode;
  section: AppSection;
  onSectionChange: (section: AppSection) => void;
  children: ReactNode;
  /** The page inside draws its own main landmark (About, Download), so the shell wraps it in a plain div. */
  pageHasMain?: boolean;
}) {
  const Main = pageHasMain ? "div" : "main";
  // Leave room at the bottom for the read-aloud bar while it shows.
  const reading = !!useReadAloud().title;
  const items = useMemo(
    () => (["today", "pray", "read", "learn", "me"] as AppSection[]).map((key) => [key, sectionMeta[key]] as SectionItem),
    [],
  );

  return (
    <div className={`app-shell ${css.shell}`}>
      {/* Safari does not move focus to the target of an in-page link, so focus main ourselves. */}
      <a
        href="#main-content"
        onClick={(event) => {
          const main = document.getElementById("main-content");
          if (!main) return;
          event.preventDefault();
          if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
          main.focus();
          main.scrollIntoView();
        }}
        className={css.skip}
      >
        Skip to content
      </a>

      <div className={css.topBar}>
        {/* One bar height on every tab, so the tabs do not move as you switch. */}
        <div className={css.topBarInner}>
          <div className={css.topBarHeader}>{header}</div>
          <div className={css.topBarNav}>
            <ShellNavigation section={section} items={items} onSectionChange={onSectionChange} desktop />
          </div>
        </div>
      </div>

      {/* No entrance animation here: switching tabs is the most frequent act in the app, and native tabs switch at once. */}
      <Main
        id={pageHasMain ? undefined : "main-content"}
        tabIndex={pageHasMain ? undefined : -1}
        className={classes(css.main, reading && css.mainReading)}
      >
        {children}
      </Main>

      <div className={css.desktopPlayer}>
        <ReadAloudBar />
      </div>

      <div className={css.dock}>
        <div className={css.dockInner}>
          <div className={css.dockPlayer}>
            <ReadAloudBar />
          </div>
          <ShellNavigation section={section} items={items} onSectionChange={onSectionChange} />
        </div>
      </div>
    </div>
  );
}
