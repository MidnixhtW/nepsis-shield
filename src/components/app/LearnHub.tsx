import type { ReactNode } from "react";
import { Link } from "react-router";
import { useSettings } from "@/hooks/useSettings";
import { LauncherIntro, SectionBackBar } from "@/components/app/SectionLauncher";
import { LearnContents, type ContentsEntry, type ContentsSection } from "@/components/app/LearnContents";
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
const BECOMING_ORTHODOX: ContentsEntry = { to: "/learn?tab=welcome", label: "Becoming Orthodox", hint: "From a first visit to baptism" };
const ORTHODOX_FOR_REFERENCE: ContentsEntry = { to: "/learn?tab=welcome", label: "How people become Orthodox", hint: "The Orthodox road, for reference" };

// The whole icons that stand beside the first two sections, from the same files as the day's icon on Today.
const THEOPHANY = { src: "/icons/days/baptism-15th-c-annunciation-cathedral-in-moscow.webp", width: 679, height: 900 };
const NICHOLAS = { src: "/icons/days/novgorod-school-saint-nicholas-ng-m-02422-national-museum-of.webp", width: 638, height: 900 };

function buildContents(serving: boolean, tradition: Tradition = "orthodox"): ContentsSection[] {
  const easternCatholic = isEasternCatholic(tradition);
  return [
    {
      title: "Start",
      icon: THEOPHANY,
      // Inquirers come here first, so the road into the Church leads the list.
      entries: [
        ...(easternCatholic ? [] : [BECOMING_ORTHODOX]),
        { to: "/learn?tab=path", label: "Next step", hint: "Short guided paths" },
        ...(tradition === "western-rite"
          ? [{ to: "/learn?tab=mass", label: "The Western Rite Mass", hint: "The Liturgy of St. Tikhon, part by part" }]
          : []),
      ],
    },
    {
      title: "Saints",
      icon: NICHOLAS,
      entries: [
        { to: "/saints", label: "Lives and name days", hint: "The saints of each day" },
        { to: "/learn?tab=stories", label: "Saint stories", hint: "One minute each" },
        { to: "/saint-prayers", label: "Prayers to the saints", hint: "A prayer to each patron" },
      ],
    },
    {
      title: "Faith and worship",
      entries: [
        { to: "/learn?tab=liturgy", label: "Divine Liturgy", hint: "Follow the service step by step" },
        { to: "/feasts", label: "Feasts and fasts", hint: "The great feasts and the fasts of the year" },
        { to: "/learn?tab=hymns", label: "Hymns of the day", hint: "Troparia and kontakia" },
        { to: "/learn?tab=byheart", label: "Learn by heart", hint: "The Creed, Our Father, Psalm 90 and more" },
        { to: "/learn?tab=qa", label: "Questions and answers", hint: "Short answers on the faith" },
        { to: "/philokalia", label: "Philokalia guide", hint: "The Fathers on watchfulness" },
        serving
          ? { to: "/learn?tab=serve", label: "Prayer on duty", hint: "Before, during and after a shift" }
          : { to: "/learn?tab=serve", label: "Faith at work", hint: "Prayer for the working day" },
      ],
    },
    {
      title: "More",
      entries: [
        { to: "/learn?tab=parish", label: "Find a parish", hint: "Churches near you" },
        ...(easternCatholic ? [ORTHODOX_FOR_REFERENCE] : []),
        { to: "/learn?tab=audio", label: "Audio", hint: "Chant, talks and radio" },
        { to: "/learn?tab=library", label: "Library", hint: "Articles and resources from your church" },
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
  const sections = buildContents(serving, getTradition(settings));
  // The place opened most recently that has a line here.
  const entries = sections.flatMap((section) => section.entries);
  const last = recent.map((place) => entries.find((entry) => entry.to === place.to)).find(Boolean);

  if (!tab) {
    return (
      <div className={css.hub}>
        <LauncherIntro title={t("learn.title")} />
        <PrayerSearch />
        <LearnContents sections={sections} last={last} />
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
