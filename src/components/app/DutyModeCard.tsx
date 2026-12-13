import { Link } from "react-router";
import { ChevronRight } from "@/components/icons";
import { roleSections } from "@/content/fieldManual";
import { responderModeLabels } from "@/lib/responderMode";
import css from "./DutyModeCard.module.css";

// The role briefs live once, in src/content/fieldManual.ts, and open in the Life and Service Guide's accordion.
// Learn lists them here so there is one picker and one wording for each role.
export function DutyModeCard() {
  return (
    <section aria-labelledby="by-calling-title" className={css.section}>
      <h2 id="by-calling-title" className={css.title}>Prayers by calling</h2>
      <p className={css.intro}>Short prayers and steps for home and for each kind of service.</p>
      <ul className={css.list}>
        {roleSections.map((section) => (
          <li key={section.mode} className={css.item}>
            <Link to={`/field-manual?open=${section.mode}`} className={css.row}>
              <span className={css.rowText}>
                <span className={css.rowLabel}>{responderModeLabels[section.mode]}</span>
                <span className={css.rowHint}>{section.focus}</span>
              </span>
              <ChevronRight aria-hidden className={css.chevron} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
