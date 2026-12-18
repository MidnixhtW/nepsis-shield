import type { ReactNode } from "react";
import { Link } from "react-router";
import { ChevronRight } from "@/components/icons";
import { FavoriteStar } from "@/components/app/FavoriteStar";
import { PatronOpening } from "@/components/app/PatronOpening";
import { PrayerPartner } from "@/components/app/PrayerPartner";
import { useFavorites } from "@/lib/favorites";
import { useRecentPlaces } from "@/lib/recentPlaces";
import { currentAddress } from "@/lib/personalTabs";
import { CURRENT_VERSION } from "@/lib/releaseInfo";
import { PolicyLinks } from "@/components/app/PolicyLinks";
import { PageHead } from "@/components/app/PageHead";
import { t } from "@/i18n";
import css from "./MeHub.module.css";

// Same row as the lists on Learn.
function Row({ to, label, hint, trailing }: { to: string; label: string; hint?: string; trailing?: ReactNode }) {
  return (
    <li className={css.item}>
      <Link
        to={to}
        className={css.row}
      >
        <span className={css.rowText}>
          <span className={css.rowLabel}>{label}</span>
          {hint ? <span className={css.rowHint}>{hint}</span> : null}
        </span>
        {trailing ? <span className={css.trailingSpace} /> : <ChevronRight aria-hidden className={css.chevron} />}
      </Link>
      {trailing ? <span className={css.trailing}>{trailing}</span> : null}
    </li>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className={css.sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}

function timeAgo(at: number) {
  const minutes = Math.round((Date.now() - at) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

export function MeHub() {
  const favorites = useFavorites();
  // Places opened before rule, names, journal and groups moved to Me were kept with their old addresses.
  const recent = useRecentPlaces()
    .map((place) => ({ ...place, to: currentAddress(place.to) }))
    .filter((place, index, all) => all.findIndex((other) => other.to === place.to) === index);

  return (
    <div className={css.hub}>
      <PageHead title={t("me.title")} className={css.intro} />

      <PatronOpening />

      <PrayerPartner />

      <Section title="Favorites">
        {favorites.length ? (
          <ul className={css.list}>
            {favorites.map((favorite) => (
              <Row key={favorite.to} to={favorite.to} label={favorite.label} hint={favorite.area} trailing={<FavoriteStar to={favorite.to} label={favorite.label} />} />
            ))}
          </ul>
        ) : (
          <p className={css.empty}>
            Use the star on any prayer, service or topic to add it to Favorites, here and on Today.
          </p>
        )}
      </Section>

      {recent.length ? (
        <Section title="Recently opened">
          <ul className={css.list}>
            {recent.map((place) => (
              <Row key={place.to} to={place.to} label={place.label} hint={`${place.area}, ${timeAgo(place.at).toLowerCase()}`} />
            ))}
          </ul>
        </Section>
      ) : null}

      <Section title="Yours">
        <ul className={css.twoColumns}>
          <Row to="/me?tab=rule" label="Rule of prayer" hint="Length, steps and prayers you added" />
          <Row to="/me?tab=names" label="Prayer list" hint="Names of the living and the departed" />
          <Row to="/me?tab=journal" label="Journal" hint="Notes and the evening examination of conscience" />
          <Row to="/me?tab=groups" label="Prayer groups" hint="Groups you have joined" />
        </ul>
      </Section>

      <Section title="App">
        <ul className={css.twoColumns}>
          <Row to="/settings" label="Settings" hint="Reminders, calendar, text size" />
          <Row to="/privacy" label="Data and backup" hint="Kept on this device only" />
          <Row to="/download" label="Install and share" hint="Android app, home screen, QR code" />
          <Row to="/about" label="About" hint="Purpose, sources and what's new" />
        </ul>
        <div className={css.versionRow}>
          <span className={css.version}>Version {CURRENT_VERSION}</span>
        </div>
      </Section>
      <PolicyLinks />
    </div>
  );
}
