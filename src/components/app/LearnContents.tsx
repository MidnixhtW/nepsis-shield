import { Link } from "react-router";
import css from "./LearnContents.module.css";

export type ContentsEntry = { to: string; label: string; hint: string };
export type ContentsSection = {
  title: string;
  entries: ContentsEntry[];
  /** An icon that stands beside the section, whole. Decorative: the names beside it say where each line goes. */
  icon?: { src: string; width: number; height: number };
};

const idFor = (title: string) => `contents-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

// Learn's first screen, set like the contents page of a prayer book: the section in rubric red, then each place by
// name with a line on what is in it. Where you left off comes first, when there is somewhere.
export function LearnContents({ sections, last }: { sections: ContentsSection[]; last?: ContentsEntry }) {
  return (
    <div className={css.contents}>
      {last ? (
        <p className={css.last}>
          Where you left off: <Link to={last.to} className={css.lastLink}>{last.label}</Link>
        </p>
      ) : null}
      {sections.map((section) => (
        <section key={section.title} aria-labelledby={idFor(section.title)} className={css.section}>
          <div className={css.text}>
            <h2 id={idFor(section.title)} className={css.heading}>{section.title}</h2>
            <ul>
              {section.entries.map((entry) => (
                <li key={entry.to}>
                  <Link to={entry.to} className={css.entry}>
                    <span className={css.name}>{entry.label}</span>
                    <span className={css.hint}>{entry.hint}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {section.icon ? (
            <img
              src={section.icon.src}
              alt=""
              width={section.icon.width}
              height={section.icon.height}
              loading="lazy"
              decoding="async"
              className={css.icon}
            />
          ) : null}
        </section>
      ))}
    </div>
  );
}
