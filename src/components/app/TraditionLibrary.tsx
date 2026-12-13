import { ChevronRight } from "@/components/icons";
import { useSettings } from "@/hooks/useSettings";
import { getTradition, libraryFor } from "@/lib/tradition";
import css from "./TraditionLibrary.module.css";

// The Library follows the person's church: the Western Rite vicariate, the Melkite eparchy, the Byzantine Catholic
// metropolia, or the OCA.
export function TraditionLibrary() {
  const { settings } = useSettings();
  const library = libraryFor(getTradition(settings));
  return (
    <div className={css.root}>
      <p className={css.intro}>{library.intro}</p>
      <ul className={css.list}>
        {library.links.map((link) => (
          <li key={link.url}>
            <a href={link.url} target="_blank" rel="noopener noreferrer" className={css.link}>
              <span className={css.linkText}>
                <span className={css.label}>{link.label}</span>
                <span className={css.hint}>{link.hint}</span>
              </span>
              <ChevronRight aria-hidden className={css.chevron} />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
