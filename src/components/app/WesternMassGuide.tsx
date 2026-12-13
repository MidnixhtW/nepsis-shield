import { ExternalLink } from "@/components/icons";
import { WESTERN_MASS } from "@/content/westernMass";
import css from "./WesternMassGuide.module.css";

// The Western Rite Mass, part by part, for Western Rite Orthodox users and anyone visiting a Western Rite parish.
export function WesternMassGuide() {
  return (
    <div className={css.guide}>
      <p className={`scripture-text ${css.intro}`}>
        Western Rite Orthodox parishes celebrate the Mass of the ancient Western Church, the Liturgy of St. Tikhon or of
        St. Gregory, with the Orthodox faith and in communion with the Orthodox bishops. Follow it part by part.
      </p>
      {WESTERN_MASS.map((section) => (
        <section key={section.title} aria-labelledby={`mass-${section.title}`} className={css.section}>
          <h2 id={`mass-${section.title}`} className={css.sectionTitle}>{section.title}</h2>
          <ol className={css.parts}>
            {section.parts.map((part) => (
              <li key={part.title}>
                <h3 className={css.partTitle}>{part.title}</h3>
                <p className={css.partBody}>{part.body}</p>
              </li>
            ))}
          </ol>
        </section>
      ))}
      <a
        href="https://www.orthodoxwest.com/"
        target="_blank"
        rel="noopener noreferrer"
        className={css.link}
      >
        The Orthodox West, from the Antiochian Western Rite Vicariate <ExternalLink aria-hidden className={css.linkIcon} />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  );
}
