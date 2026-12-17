import { Link } from "react-router";
import { DailyReadings } from "@/components/app/DailyReadings";
import { OrthodoxBible } from "@/components/app/OrthodoxBible";
import { ReadingPlans } from "@/components/app/ReadingPlans";
import { LauncherIntro } from "@/components/app/SectionLauncher";
import { t } from "@/i18n";
import css from "./ReadHub.module.css";

export type ReadTab = "daily" | "bible" | "plans";

// Each part of Read has its own address (?read=bible), so it can be linked, starred and reached with Back.
const PARTS: { tab: ReadTab; label: string }[] = [
  { tab: "daily", label: "Daily" },
  { tab: "bible", label: "Bible" },
  { tab: "plans", label: "Plans" },
];

export function ReadHub({ tab }: { tab: ReadTab }) {
  return (
    <div className={css.hub}>
      <LauncherIntro title={t("read.title")} />

      <div>
        <nav aria-label="Read" className={css.tabs}>
          {PARTS.map((part) => (
            <Link key={part.tab} to={`/read?read=${part.tab}`} aria-current={part.tab === tab ? "page" : undefined} className={css.tab}>
              {part.label}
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
