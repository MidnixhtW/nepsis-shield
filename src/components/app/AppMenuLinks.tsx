import { type ReactNode, useState } from "react";
import { Search } from "@/components/icons";
import { Link } from "react-router";
import { Input } from "@/components/ui/input";
import { SheetClose } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/app/ThemeToggle";
import { SeasonRibbon } from "@/components/app/SeasonRibbon";
import { searchIndex, useSearchIndex } from "@/lib/prayerSearch";
import { CURRENT_VERSION } from "@/lib/releaseInfo";
import { useSettings } from "@/hooks/useSettings";
import { currentSeason } from "@/lib/fastingSeasons";
import { seasonTimeLine } from "@/lib/dayIcon";
import { liturgicalSeason, SEASON_LABELS } from "@/lib/liturgicalSeason";
import css from "./AppHeader.module.css";

// The menu's contents, loaded only when the menu opens (AppHeader imports this file lazily), so the search index and
// the release notes stay out of every page's first download.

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
export default function MenuLinks() {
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

          <MenuSection title="Prayer">
            <MenuLink to="/settings#prayer-reminders" label="Prayer reminders" description="When the app reminds you to pray" />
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
