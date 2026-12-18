import { Link } from "react-router";
import { DailyReadings } from "@/components/app/DailyReadings";
import { OrthodoxBible } from "@/components/app/OrthodoxBible";
import { ReadingPlans } from "@/components/app/ReadingPlans";
import { PrayerSearch } from "@/components/app/PrayerSearch";
import { LauncherIntro, SectionBackBar, SectionLauncher, type LauncherGroup } from "@/components/app/SectionLauncher";
import { t } from "@/i18n";
import css from "./ReadHub.module.css";

export type ReadTab = "daily" | "bible" | "plans";

// Each part of Read has its own address (?read=bible), so it can be linked, starred and reached with Back.
const PARTS: { tab: ReadTab; label: string; title: string }[] = [
  { tab: "daily", label: "Daily", title: "Daily readings" },
  { tab: "bible", label: "Bible", title: "Bible" },
  { tab: "plans", label: "Plans", title: "Reading plans" },
];

// The starting screen of Read: the same picture tiles as Pray and Learn.
const LAUNCHER: LauncherGroup[] = [
  {
    title: "Scripture",
    tiles: [
      { to: "/read?read=daily", glyph: "gospel", label: "Daily readings", hint: "The Epistle and Gospel of the day" },
      { to: "/read?read=bible", art: "pantocrator", label: "Bible", hint: "The Old and New Testaments" },
      { to: "/read?read=plans", glyph: "calendar", label: "Reading plans", hint: "A passage for each day" },
    ],
  },
];

export function ReadHub({ tab }: { tab: ReadTab | null }) {
  if (!tab) {
    return (
      <div className={css.hub}>
        <LauncherIntro title={t("read.title")} />
        <PrayerSearch />
        <SectionLauncher groups={LAUNCHER} />
      </div>
    );
  }

  const part = PARTS.find((item) => item.tab === tab) ?? PARTS[0];
  return (
    <div className={css.hub}>
      <SectionBackBar backTo="/read" backLabel={t("read.title")} title={part.title} favoriteTo={`/read?read=${tab}`} />

      <div>
        <nav aria-label="Read" className={css.tabs}>
          {PARTS.map((item) => (
            <Link key={item.tab} to={`/read?read=${item.tab}`} aria-current={item.tab === tab ? "page" : undefined} className={css.tab}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className={css.panel}>
          {tab === "daily" ? <DailyReadings /> : null}
          {tab === "bible" ? <OrthodoxBible /> : null}
          {tab === "plans" ? <ReadingPlans /> : null}
        </div>
      </div>
    </div>
  );
}
