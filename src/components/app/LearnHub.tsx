import type { ReactNode } from "react";
import { Link } from "react-router";
import { useSettings } from "@/hooks/useSettings";
import { continueTile, LauncherIntro, SectionBackBar, SectionLauncher, type LauncherGroup, type LauncherTile } from "@/components/app/SectionLauncher";
import { PrayerSearch } from "@/components/app/PrayerSearch";
import { CatechesisQA } from "@/components/app/CatechesisQA";
import { InclusiveChristianPath } from "@/components/app/InclusiveChristianPath";
import { OrthodoxDailyGuide } from "@/components/app/OrthodoxDailyGuide";
import { HymnsAndPropers } from "@/components/app/HymnsAndPropers";
import { ParishFinder } from "@/components/app/ParishFinder";
import { DivineLiturgyCompanion } from "@/components/app/DivineLiturgyCompanion";
import { OrthodoxAudioLibrary } from "@/components/app/OrthodoxAudioLibrary";
import { PrayerChallenges } from "@/components/app/PrayerChallenges";
import { SeasonPaths } from "@/components/app/SeasonPaths";
import { PersonalizedPath } from "@/components/app/PersonalizedPath";
import { PrayerMemorizer } from "@/components/app/PrayerMemorizer";
import { WesternMassGuide } from "@/components/app/WesternMassGuide";
import { TraditionLibrary } from "@/components/app/TraditionLibrary";
import { ArabicPrayers } from "@/components/app/ArabicPrayers";
import { getTradition, isEasternCatholic, type Tradition } from "@/lib/tradition";
import { DutyModeCard } from "@/components/app/DutyModeCard";
import { ForThoseWhoServe } from "@/components/app/ForThoseWhoServe";
import { BecomingOrthodox } from "@/components/app/BecomingOrthodox";
import { SaintStoriesFeed } from "@/components/app/SaintStoriesFeed";
import { useRecentPlaces } from "@/lib/recentPlaces";
import { useResponderMode } from "@/lib/responderMode";
import { t } from "@/i18n";
import css from "./LearnHub.module.css";

export type LearnTab = "welcome" | "path" | "challenges" | "creed" | "byheart" | "guide" | "qa" | "liturgy" | "audio" | "library" | "hymns" | "parish" | "serve" | "stories" | "mass";

// path and challenges are the parts of "Next step"; welcome is Becoming Orthodox, its own page; guide and serve are old
// names for one page. Eastern Catholics see the Orthodox road under More, for reference, rather than as their next step.
const BECOMING_ORTHODOX: LauncherTile = { to: "/learn?tab=welcome", art: "theophany", label: "Becoming Orthodox", hint: "From a first visit to baptism" };
const ORTHODOX_FOR_REFERENCE: LauncherTile = { to: "/learn?tab=welcome", art: "theophany", label: "How people become Orthodox", hint: "The Orthodox road, for reference" };

function buildLauncher(serving: boolean, tradition: Tradition = "orthodox"): LauncherGroup[] {
  const easternCatholic = isEasternCatholic(tradition);
  return [
    {
      title: "Start",
      // Inquirers come here first, so the road into the Church leads the list.
      tiles: [
        ...(easternCatholic ? [] : [BECOMING_ORTHODOX]),
        { to: "/learn?tab=path", glyph: "sun", label: "Next step", hint: "A path for you, and short guided paths" },
        ...(tradition === "western-rite"
          ? [{ to: "/learn?tab=mass", glyph: "chalice" as const, label: "The Western Rite Mass", hint: "The Liturgy of St. Tikhon, part by part" }]
          : []),
      ],
    },
    {
      title: "Saints",
      tiles: [
        { to: "/learn?tab=stories", art: "george", label: "Saint stories", hint: "One-minute stories to swipe and hear" },
        { to: "/saints", art: "nicholas", label: "Lives and name days", hint: "The saints of each day, and name days" },
        { to: "/saint-prayers", art: "pentecost", label: "Prayers to the saints", hint: "A prayer to each patron saint" },
      ],
    },
    {
      title: "Faith and worship",
      tiles: [
        { to: "/learn?tab=byheart", glyph: "gospel", label: "Learn by heart", hint: "The Creed, Our Father, Psalm 90 and more" },
        { to: "/learn?tab=qa", glyph: "saint", label: "Questions and answers", hint: "Short answers on the faith" },
        { to: "/learn?tab=liturgy", glyph: "censer", label: "Divine Liturgy", hint: "Follow the service step by step" },
        { to: "/learn?tab=hymns", glyph: "bell", label: "Hymns of the day", hint: "Troparia and kontakia" },
        { to: "/feasts", glyph: "calendar", label: "Feasts and fasts", hint: "The great feasts and the fasts of the year" },
        { to: "/philokalia", glyph: "lamp", label: "Philokalia guide", hint: "The Fathers on watchfulness" },
        serving
          ? { to: "/learn?tab=serve", glyph: "clock", label: "Prayer on duty", hint: "Prayer before, during and after a shift" }
          : { to: "/learn?tab=serve", glyph: "clock", label: "Faith at work", hint: "Prayer for the working day" },
      ],
    },
    {
      title: "More",
      tiles: [
        { to: "/learn?tab=parish", glyph: "church", label: "Find a parish", hint: "Churches near you" },
        ...(easternCatholic ? [ORTHODOX_FOR_REFERENCE] : []),
        { to: "/learn?tab=audio", glyph: "sound", label: "Audio", hint: "Chant, talks and radio" },
        { to: "/learn?tab=library", glyph: "panel", label: "Library", hint: "Articles and resources from your church" },
      ],
    },
  ];
}

const NEXT_STEP_VIEWS: Array<{ tab: LearnTab; label: string }> = [
  { tab: "path", label: "Suggested path" },
  { tab: "challenges", label: "Seasons and paths" },
];

function NextStep({ tab }: { tab: LearnTab }) {
  return (
    <div className={css.stack}>
      <nav aria-label="Next step" className={css.steps}>
        {NEXT_STEP_VIEWS.map((view) => (
          <Link
            key={view.tab}
            to={`/learn?tab=${view.tab}`}
            replace
            aria-current={view.tab === tab ? "page" : undefined}
            className={css.step}
          >
            {view.label}
          </Link>
        ))}
      </nav>
      {tab === "challenges" ? (
        <>
          <SeasonPaths />
          <PrayerChallenges />
        </>
      ) : (
        <PersonalizedPath />
      )}
    </div>
  );
}

const onDuty = (
  <div className={css.stackLoose}>
    <DutyModeCard />
    <ForThoseWhoServe />
    <OrthodoxDailyGuide />
  </div>
);

const content: Record<LearnTab, ReactNode> = {
  welcome: (
    <div className={css.stack}>
      <BecomingOrthodox />
      <InclusiveChristianPath />
    </div>
  ),
  path: <NextStep tab="path" />,
  challenges: <NextStep tab="challenges" />,
  // The old Creed address opens the Creed in Learn by heart.
  creed: <PrayerMemorizer defaultPrayer="creed" />,
  byheart: <ByHeart />,
  guide: onDuty,
  qa: <CatechesisQA />,
  liturgy: <DivineLiturgyCompanion />,
  audio: <OrthodoxAudioLibrary />,
  hymns: <HymnsAndPropers />,
  parish: <ParishFinder />,
  library: <TraditionLibrary />,
  mass: <WesternMassGuide />,
  serve: onDuty,
  stories: <SaintStoriesFeed />,
};

// Arabic prayers first for Melkites and anyone who chose Arabic.
function ByHeart() {
  const { settings } = useSettings();
  const arabic = settings.jurisdiction === "melkite" || settings.language === "ar";
  return (
    <div className={css.stackLoose}>
      {arabic ? <ArabicPrayers /> : null}
      <PrayerMemorizer />
    </div>
  );
}

export function LearnHub({ tab }: { tab: LearnTab | null }) {
  const [role] = useResponderMode();
  const serving = role !== "civilian";
  const recent = useRecentPlaces();
  const { settings } = useSettings();
  const groups = buildLauncher(serving, getTradition(settings));
  // The lead card picks up where you left off, so say so; otherwise it reads as a repeat of a tile below.
  const last = continueTile(groups, recent);
  const lead = last ? { ...last, cta: "Continue", duration: "Where you left off" } : undefined;

  if (!tab) {
    return (
      <div className={css.hub}>
        <LauncherIntro title={t("learn.title")} />
        <PrayerSearch />
        <SectionLauncher groups={groups} lead={lead ?? null} />
      </div>
    );
  }

  const workTitle = serving ? "Prayer on duty" : "Faith at work";
  const easternCatholic = isEasternCatholic(getTradition(settings));
  const titles: Record<LearnTab, string> = {
    welcome: easternCatholic ? ORTHODOX_FOR_REFERENCE.label : BECOMING_ORTHODOX.label,
    path: "Next step",
    challenges: "Next step",
    creed: "Learn by heart",
    byheart: "Learn by heart",
    qa: "Questions and answers",
    guide: workTitle,
    serve: workTitle,
    liturgy: "Divine Liturgy",
    hymns: "Hymns of the day",
    audio: "Audio",
    parish: "Find a parish",
    library: "Library",
    mass: "The Western Rite Mass",
    stories: "Saint stories",
  };

  return (
    <div className={css.practice}>
      <SectionBackBar backTo="/learn" backLabel="Learn" title={titles[tab]} favoriteTo={`/learn?tab=${tab}`} />
      {content[tab]}
    </div>
  );
}
