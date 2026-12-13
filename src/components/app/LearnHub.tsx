import type { ReactNode } from "react";
import { Link } from "react-router";
import { useSettings } from "@/hooks/useSettings";
import { continueTile, LauncherIntro, SectionBackBar, SectionLauncher, type LauncherGroup } from "@/components/app/SectionLauncher";
import { CatechesisQA } from "@/components/app/CatechesisQA";
import { InclusiveChristianPath } from "@/components/app/InclusiveChristianPath";
import { OrthodoxDailyGuide } from "@/components/app/OrthodoxDailyGuide";
import { HymnsAndPropers } from "@/components/app/HymnsAndPropers";
import { ParishFinder } from "@/components/app/ParishFinder";
import { DivineLiturgyCompanion } from "@/components/app/DivineLiturgyCompanion";
import { OrthodoxAudioLibrary } from "@/components/app/OrthodoxAudioLibrary";
import { PrayerChallenges } from "@/components/app/PrayerChallenges";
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
import { isPhilokaliaUnlocked } from "@/lib/philokaliaUnlock";
import { useRecentPlaces } from "@/lib/recentPlaces";
import { useResponderMode } from "@/lib/responderMode";
import { t } from "@/i18n";
import css from "./LearnHub.module.css";

export type LearnTab = "welcome" | "path" | "challenges" | "creed" | "byheart" | "guide" | "qa" | "liturgy" | "audio" | "library" | "hymns" | "parish" | "serve" | "stories" | "mass";

// welcome, path and challenges are the three parts of "Your next step"; guide and serve are old names for one page.
// Eastern Catholics see the Orthodox road under More, for reference, rather than as their next step.
const BECOMING_ORTHODOX = { to: "/learn?tab=welcome", art: "theophany", label: "Becoming Orthodox", hint: "From a first visit to baptism" };
const ORTHODOX_FOR_REFERENCE = { to: "/learn?tab=welcome", art: "theophany", label: "How people become Orthodox", hint: "The Orthodox road, for reference" };

function buildLauncher(serving: boolean, philokalia: boolean, tradition: Tradition = "orthodox"): LauncherGroup[] {
  const easternCatholic = isEasternCatholic(tradition);
  return [
    {
      title: "Start",
      tiles: [
        { to: "/learn?tab=path", label: "Your next step", hint: "A path for you, and short guided paths" },
        ...(easternCatholic
          ? [{ to: "/learn?tab=liturgy", label: "Byzantine prayer life", hint: "The Divine Liturgy, step by step" }]
          : [{ ...BECOMING_ORTHODOX, art: undefined }]),
        ...(tradition === "western-rite"
          ? [{ to: "/learn?tab=mass", label: "The Western Rite Mass", hint: "The Liturgy of St. Tikhon, part by part" }]
          : []),
      ],
    },
    {
      title: "Saints",
      tiles: [
        { to: "/learn?tab=stories", art: "george", label: "Saint stories", hint: "One-minute stories to swipe and hear" },
        { to: "/saints", art: "nicholas", label: "Lives and name days", hint: "Lives, patrons and name days" },
        serving
          ? { to: "/learn?tab=serve", art: "michael", label: "On duty", hint: "Prayer before, during and after a shift" }
          : { to: "/learn?tab=serve", art: "michael", label: "Faith at work", hint: "Prayer for work, stress and daily life" },
      ],
    },
    {
      title: "Faith and worship",
      tiles: [
        { to: "/learn?tab=byheart", label: "Learn by heart", hint: "The Creed, Our Father, Psalm 90 and more" },
        { to: "/learn?tab=qa", label: "Questions and answers", hint: "Icons, fasting, saints and more" },
        { to: "/learn?tab=liturgy", label: "Divine Liturgy", hint: "Follow the service step by step" },
        { to: "/learn?tab=hymns", label: "Hymns of the day", hint: "Troparia and kontakia" },
        ...(philokalia ? [{ to: "/philokalia", label: "Philokalia guide", hint: "The Fathers on watchfulness" }] : []),
      ],
    },
    {
      title: "More",
      tiles: [
        { to: "/learn?tab=parish", label: "Find a parish", hint: "Churches near you" },
        ...(easternCatholic ? [{ ...ORTHODOX_FOR_REFERENCE, art: undefined }] : []),
        { to: "/learn?tab=audio", label: "Audio", hint: "Chant, talks and radio" },
        { to: "/learn?tab=library", label: "Library", hint: "Articles and resources from your church" },
      ],
    },
  ];
}

const NEXT_STEP_VIEWS: Array<{ tab: LearnTab; label: string }> = [
  { tab: "path", label: "Your path" },
  { tab: "welcome", label: "Becoming Orthodox" },
  { tab: "challenges", label: "Guided paths" },
];

function NextStep({ tab }: { tab: LearnTab }) {
  const { settings } = useSettings();
  const easternCatholic = settings.jurisdiction === "melkite" || settings.jurisdiction === "ruthenian";
  const views = NEXT_STEP_VIEWS.filter((view) => !(easternCatholic && view.tab === "welcome" && tab !== "welcome")).map((view) =>
    easternCatholic && view.tab === "welcome" ? { ...view, label: "How people become Orthodox" } : view,
  );
  return (
    <div className={css.stack}>
      <nav aria-label="Your next step" className={css.steps}>
        {views.map((view) => (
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
      {tab === "welcome" ? (
        <>
          <BecomingOrthodox />
          <InclusiveChristianPath />
        </>
      ) : tab === "challenges" ? (
        <PrayerChallenges />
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
  welcome: <NextStep tab="welcome" />,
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
  const philokalia = isPhilokaliaUnlocked();
  const recent = useRecentPlaces();
  const { settings } = useSettings();
  const groups = buildLauncher(serving, philokalia, getTradition(settings));
  const lead = continueTile(groups, recent);

  if (!tab) {
    return (
      <div className={css.hub}>
        <LauncherIntro title={t("learn.title")} />
        <SectionLauncher groups={groups} lead={lead ?? null} />
      </div>
    );
  }

  const workTitle = serving ? "On duty" : "Faith at work";
  const titles: Record<LearnTab, string> = {
    welcome: "Your next step",
    path: "Your next step",
    challenges: "Your next step",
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
