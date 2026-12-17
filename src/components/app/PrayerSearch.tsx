import { getTradition, isEasternCatholic } from "@/lib/tradition";
import { useId, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ChevronRight, Search } from "@/components/icons";
import { Input } from "@/components/ui/input";
import { useSettings } from "@/hooks/useSettings";
import { searchIndex, useSearchIndex } from "@/lib/prayerSearch";
import { useRecentPlaces } from "@/lib/recentPlaces";
import css from "./PrayerSearch.module.css";

function ResultRow({ to, title, where }: { to: string; title: string; where: string }) {
  return (
    <li className={css.item}>
      <Link to={to} className={css.row}>
        <span className={css.rowText}>
          <span className={css.rowLabel}>{title}</span>
          <span className={css.rowHint}>{where}</span>
        </span>
        <ChevronRight aria-hidden className={css.chevron} />
      </Link>
    </li>
  );
}

// The search at the top of Pray: find a prayer, a service or a guide entry by name. Enter opens the first result.
export function PrayerSearch() {
  const [query, setQuery] = useState("");
  const { entries, load } = useSearchIndex();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const id = useId();
  const recent = useRecentPlaces().slice(0, 4);
  // While the box is open and empty, offer the places opened last instead of a blank list.
  const [open, setOpen] = useState(false);
  const typed = query.trim();
  const results = typed ? searchIndex(entries, typed, { westernRite: settings.westernRite, easternCatholic: isEasternCatholic(getTradition(settings)) }) : [];
  const status = !typed ? "" : !results.length ? "No results" : results.length === 1 ? "1 result" : `${results.length} results`;

  return (
    <section
      role="search"
      aria-label="Find a prayer or page"
      className={css.search}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <div className={css.field}>
        <Search aria-hidden className={css.icon} />
        <Input
          id={`${id}-input`}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => {
            load();
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && results[0]) navigate(results[0].to);
            if (event.key === "Escape") setQuery("");
          }}
          placeholder="Find a prayer or page"
          aria-label="Find a prayer or page by name"
          aria-describedby={`${id}-status`}
          autoComplete="off"
          enterKeyHint="go"
          className={css.input}
        />
      </div>

      <p id={`${id}-status`} aria-live="polite" className={typed ? css.status : "sr-only"}>
        {status}
      </p>

      {open && !typed && recent.length ? (
        <div>
          <p className={css.status}>Opened lately</p>
          <ul className={css.list} aria-label="Opened lately">
            {recent.map((place) => (
              <ResultRow key={place.to} to={place.to} title={place.label} where={place.area} />
            ))}
          </ul>
        </div>
      ) : null}

      {typed && results.length ? (
        <ul className={css.list} aria-label="Search results">
          {results.map((entry) => (
            <ResultRow key={entry.id} to={entry.to} title={entry.title} where={entry.where} />
          ))}
        </ul>
      ) : null}

      {typed && !results.length ? (
        <div className={css.empty}>
          <p className={css.emptyText}>No prayer or page here matches that. You can also look among the saints or in the Life and service guide.</p>
          <ul className={css.list}>
            <ResultRow to="/saints" title="Search the saints" where="Lives and patron saints" />
            <ResultRow to="/field-manual" title="Search the Life and service guide" where="Prayers for duty, stress, grief and more" />
          </ul>
        </div>
      ) : null}
    </section>
  );
}
