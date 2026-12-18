import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { AppHeader } from "@/components/app/AppHeader";

import { AppShell, type AppSection } from "@/components/app/AppShell";
import { Skeleton } from "@/components/ui/skeleton";
import type { LearnTab } from "@/components/app/LearnHub";
import type { PrayerTab } from "@/components/app/PrayerHub";
import { isPersonalTab } from "@/lib/personalTabs";
import type { ReadTab } from "@/components/app/ReadHub";
import { QuickStartDialog } from "@/components/app/QuickStartDialog";
import { ChunkBoundary } from "@/components/app/ChunkBoundary";
// Today is the first screen almost everyone sees, so it ships in the main bundle and never waits on a placeholder.
import { TodayOverview } from "@/components/app/TodayOverview";
import NotFound from "@/pages/NotFound";
import { saveGlobalResume } from "@/lib/dailyHabits";
import { recordVisit } from "@/lib/recentPlaces";
import css from "./Index.module.css";

const loadLearnHub = () => import("@/components/app/LearnHub");
const loadPrayerHub = () => import("@/components/app/PrayerHub");
const loadReadHub = () => import("@/components/app/ReadHub");
const loadMeHub = () => import("@/components/app/MeHub");

const LearnHub = lazy(() => loadLearnHub().then((module) => ({ default: module.LearnHub })));
const PrayerHub = lazy(() => loadPrayerHub().then((module) => ({ default: module.PrayerHub })));
const ReadHub = lazy(() => loadReadHub().then((module) => ({ default: module.ReadHub })));
const MeHub = lazy(() => loadMeHub().then((module) => ({ default: module.MeHub })));

// Fetch the other tabs once the first screen is up, so switching tabs never shows the loading placeholder.
function preloadTabs() {
  const load = () => {
    // A preload cut short (leaving the page, no signal) is harmless: the tab loads again when opened.
    for (const load of [loadPrayerHub, loadReadHub, loadLearnHub, loadMeHub]) load().catch(() => {});
  };
  if ("requestIdleCallback" in window) window.requestIdleCallback(load, { timeout: 3000 });
  else setTimeout(load, 1500);
}

// Shaped like the screen it stands in for, so the page never looks empty while a tab loads.
function SectionPlaceholder() {
  return (
    <div role="status" aria-label="Loading Nepsis Shield" className={css.placeholder}>
      <Skeleton className={css.placeholderLead} />
      <Skeleton className={css.placeholderMiddle} />
      <Skeleton className={css.placeholderFoot} />
    </div>
  );
}
const MonasticAudioPlayer = lazy(() => import("@/components/app/MonasticAudioPlayer").then((module) => ({ default: module.MonasticAudioPlayer })));

const SECTIONS: AppSection[] = ["today", "pray", "read", "learn", "me"];

type SectionTarget = {
  section: AppSection;
  tab?: PrayerTab | LearnTab | string;
  read?: ReadTab | string;
};

function isSection(x: string | undefined): x is AppSection {
  return !!x && (SECTIONS as string[]).includes(x);
}

const legacyMap: Record<
  string,
  { section: AppSection; tab?: string; read?: ReadTab }
> = {
  prayers: { section: "pray", tab: "prayers" },
  counter: { section: "pray", tab: "counter" },
  reflection: { section: "me", tab: "journal" },
  readings: { section: "read", read: "daily" },
  catechesis: { section: "learn" },
  today: { section: "today" },
};

function isPrayerTab(x: string | null): x is PrayerTab {
  return x === "daily" || x === "rule" || x === "family" || x === "prayers" || x === "names" || x === "services" || x === "groups" || x === "counter" || x === "prep" || x === "communion" || x === "journal" || x === "sleep" || x === "rosary" || x === "stations" || x === "lectio" || x === "compline-west" || x === "lauds-west" || x === "vespers-west" || x === "novena" || x === "psalter";
}

function isReadTab(x: string | null): x is ReadTab {
  return x === "daily" || x === "bible" || x === "plans";
}

function isLearnTab(x: string | null): x is LearnTab {
  return (
    x === "welcome" ||
    x === "path" ||
    x === "challenges" ||
    x === "creed" ||
    x === "byheart" ||
    x === "guide" ||
    x === "qa" ||
    x === "liturgy" ||
    x === "audio" ||
    x === "library" ||
    x === "hymns" ||
    x === "parish" ||
    x === "serve" ||
    x === "stories" ||
    x === "mass"
  );
}

function resumeLabel(to: SectionTarget) {
  if (to.section === "pray") return to.tab === "daily" ? "Continue prayer" : "Back to Pray";
  if (to.section === "read") return "Continue reading";
  if (to.section === "learn") return "Back to Learn";
  if (to.section === "me") return "Back to Me";
  return "Back to Today";
}

const Index = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Remember the place for "Recently opened" on Me.
  useEffect(() => {
    recordVisit(location.pathname, location.search);
  }, [location.pathname, location.search]);

  useEffect(preloadTabs, []);

  const params = useParams();
  const [searchParams] = useSearchParams();

  // Rule, names, journal and groups moved from Pray to Me. An old /pray?tab=names link (a saved favorite, a shared
  // group invite with &join=) opens the same screen at its new address, keeping its other parameters.
  const movedToMe = params.section === "pray" && isPersonalTab(searchParams.get("tab"));
  useEffect(() => {
    if (movedToMe) navigate(`/me?${searchParams.toString()}`, { replace: true });
  }, [movedToMe, navigate, searchParams]);

  useEffect(() => {
    const raw = params.section;
    if (!raw) return;
    if (isSection(raw)) return;

    const mapped = legacyMap[raw];
    if (!mapped) return;

    const next = new URLSearchParams(searchParams);
    if (mapped.tab) next.set("tab", mapped.tab);
    else next.delete("tab");
    if (mapped.read) next.set("read", mapped.read);

    const qs = next.toString();
    navigate(qs ? `/${mapped.section}?${qs}` : `/${mapped.section}`, { replace: true });
  }, [navigate, params.section, searchParams]);

  const initial = useMemo<AppSection>(() => {
    if (!params.section) return "today";
    if (isSection(params.section)) return params.section;
    if (legacyMap[params.section]) return legacyMap[params.section].section;
    return "today";
  }, [params.section]);

  const [section, setSection] = useState<AppSection>(initial);

  useEffect(() => {
    if (!params.section) {
      setSection("today");
      return;
    }

    if (isSection(params.section)) {
      setSection(params.section);
      return;
    }

    const mapped = legacyMap[params.section];
    if (mapped) setSection(mapped.section);
  }, [params.section]);

  if (params.section && !isSection(params.section) && !legacyMap[params.section]) {
    return <NotFound />;
  }

  function navigateTo(target: SectionTarget) {
    // Older targets still name Pray for the tools that now live under Me.
    const to: SectionTarget = target.section === "pray" && isPersonalTab(target.tab) ? { ...target, section: "me" } : target;
    const next = new URLSearchParams(searchParams);

    if ((to.section === "pray" || to.section === "learn" || to.section === "me") && to.tab) next.set("tab", to.tab);
    else next.delete("tab");

    if (to.section === "read" && to.read) next.set("read", to.read);
    else next.delete("read");

    saveGlobalResume({
      label: resumeLabel(to),
      helper: to.section === "today" ? "Today's prayers and readings." : "Last place you opened.",
      target: { section: to.section, tab: to.tab, read: to.read },
    });

    const qs = next.toString();
    navigate(to.section === "today" ? "/today" : qs ? `/${to.section}?${qs}` : `/${to.section}`);
    setSection(to.section);
  }

  // A tab in the bar always opens that tab's own starting screen, the way most apps behave.
  function onSectionChange(nextSection: AppSection) {
    navigate(`/${nextSection}`);
    setSection(nextSection);
  }

  // With no ?tab= the Pray and Learn tabs open on their tiles.
  const tabRaw = searchParams.get("tab");
  const prayerTab: PrayerTab | null = isPrayerTab(tabRaw) && !isPersonalTab(tabRaw) ? tabRaw : null;
  // Me opens on its own page, or on one of your own tools when ?tab= names one.
  const meTab: PrayerTab | null = isPersonalTab(tabRaw) ? tabRaw : null;
  const learnTab: LearnTab | null = isLearnTab(tabRaw) ? tabRaw : null;

  const readTabRaw = searchParams.get("read");
  // With no ?read= the Read tab opens on its tiles, like Pray and Learn.
  const readTab: ReadTab | null = isReadTab(readTabRaw) ? readTabRaw : null;

  return (
    <QuickStartDialog>
    <AppShell
      header={<AppHeader compact={section !== "today"} />}
      section={section}
      onSectionChange={onSectionChange}
    >
      {/* The player loads on its own, so it never holds back the page behind the placeholder. */}
      <ChunkBoundary fallback={null}>
        <Suspense fallback={null}>
          <MonasticAudioPlayer />
        </Suspense>
      </ChunkBoundary>
      <ChunkBoundary resetKey={section}>
      <Suspense fallback={<SectionPlaceholder />}>

        <div className={css.sections}>
          {section === "today" ? (
            <div className={css.today}>
              <TodayOverview onNavigate={navigateTo} onOpenRoute={(path) => navigate(path)} />
            </div>
          ) : null}

          {section === "pray" && !movedToMe ? (
            <PrayerHub key={prayerTab ?? "home"} tab={prayerTab} />
          ) : null}
          {section === "read" ? (
            <ReadHub tab={readTab} />
          ) : null}
          {section === "learn" ? (
            <LearnHub key={learnTab ?? "home"} tab={learnTab} />
          ) : null}
          {section === "me" ? (meTab ? <PrayerHub key={meTab} tab={meTab} /> : <MeHub />) : null}

        </div>
      </Suspense>
      </ChunkBoundary>
    </AppShell>
    </QuickStartDialog>
  );
};

export default Index;
