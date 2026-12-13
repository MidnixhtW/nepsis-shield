import { type ComponentType, type ReactNode, useMemo } from "react";
import { BrandSeal } from "@/components/app/BrandMark";
import { CenserIcon, ChurchDomeIcon, GospelBookIcon, VigilLampIcon } from "@/components/app/OrthodoxMotifs";
import { classes } from "@/lib/classes";
import { enterTab, leaveTab } from "@/lib/tabScroll";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ReadAloudBar } from "@/components/app/ReadAloudBar";
import { useReadAloud } from "@/lib/readAloud";
import { t, type MessageKey } from "@/i18n";
import css from "./AppShell.module.css";

export type AppSection = "today" | "pray" | "read" | "learn" | "me";

type SectionItem = [
  AppSection,
  { label: MessageKey; icon: ComponentType<{ className?: string }>; aria: MessageKey },
];

const sectionMeta: Record<AppSection, SectionItem[1]> = {
  today: { label: "nav.today", icon: BrandSeal, aria: "nav.today.aria" },
  pray: { label: "nav.pray", icon: CenserIcon, aria: "nav.pray.aria" },
  read: { label: "nav.read", icon: GospelBookIcon, aria: "nav.read.aria" },
  learn: { label: "nav.learn", icon: ChurchDomeIcon, aria: "nav.learn.aria" },
  // Me holds your own rule, names and journal: the lamp kept burning in the icon corner at home.
  me: { label: "nav.me", icon: VigilLampIcon, aria: "nav.me.aria" },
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
  return (
    <nav
      aria-label={desktop ? t("nav.primary") : t("nav.primaryMobile")}
      className={classes(css.nav, desktop && css.navDesktop)}
    >
      <ToggleGroup
        type="single"
        value={section}
        onValueChange={(value) => {
          // Tapping the tab already open returns to its top, the way native tab bars behave.
          if (!value || value === section) {
            window.scrollTo({ top: 0, left: 0, behavior: "auto" });
            return;
          }
          leaveTab(section);
          enterTab(value);
          onSectionChange(value as AppSection);
        }}
        className={css.tabGroup}
      >
        {items.map(([key, meta]) => {
          const Icon = meta.icon;
          return (
            <ToggleGroupItem
              key={key}
              value={key}
              aria-label={t(meta.aria)}
              className={css.tab}
            >
              <div className={css.tabBody}>
                <Icon className={css.tabIcon} />
                <span className={css.tabLabel}>
                  {t(meta.label)}
                </span>
              </div>
            </ToggleGroupItem>
          );
        })}
      </ToggleGroup>
    </nav>
  );
}

export function AppShell({
  header,
  section,
  onSectionChange,
  children,
}: {
  header?: ReactNode;
  section: AppSection;
  onSectionChange: (section: AppSection) => void;
  children: ReactNode;
}) {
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
          main.focus();
          main.scrollIntoView();
        }}
        className={css.skip}
      >
        Skip to content
      </a>

      <div className={css.topBar}>
        {/* Today carries the name and date; the other tabs get a slimmer bar so their own heading leads. */}
        <div className={classes(css.topBarInner, section === "today" && css.topBarToday)}>
          <div className={css.topBarHeader}>{header}</div>
          <div className={css.topBarNav}>
            <ShellNavigation section={section} items={items} onSectionChange={onSectionChange} desktop />
          </div>
        </div>
      </div>

      {/* No entrance animation here: switching tabs is the most frequent act in the app, and native tabs switch at once. */}
      <main
        id="main-content"
        tabIndex={-1}
        className={classes(css.main, reading && css.mainReading)}
      >
        {children}
      </main>

      <div className={css.desktopPlayer}>
        <ReadAloudBar />
      </div>

      <div className={css.dock}>
        <div className={css.dockInner}>
          <ReadAloudBar />
          <ShellNavigation section={section} items={items} onSectionChange={onSectionChange} />
        </div>
      </div>
    </div>
  );
}
