import { useEffect, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { format, parseISO } from "date-fns";
import { ChevronRight, Clock, Moon, Sliders, Star, Sun, Volume } from "@/components/icons";
import { CenserIcon, ChaliceIcon, ChurchDomeIcon, GospelBookIcon, SaintHaloIcon, ThreeBarCrossIcon, VigilLampIcon } from "@/components/app/OrthodoxMotifs";
import { FavoriteStar } from "@/components/app/FavoriteStar";
import { MeShelf, type ShelfCard } from "@/components/app/MeShelf";
import { PatronOpening } from "@/components/app/PatronOpening";
import { PrayerPartner } from "@/components/app/PrayerPartner";
import type { PrayerTime } from "@/content/dailyPrayerSteps";
import { useSettings } from "@/hooks/useSettings";
import { useFavorites } from "@/lib/favorites";
import { artAvoidingToday } from "@/lib/hourArt";
import { HOURS, inPrayerOrder, useMyPrayers } from "@/lib/myPrayers";
import { READERS } from "@/lib/narration";
import { onOfflineAudioChange, readerClipUrls, savedClipCount } from "@/lib/offlineAudio";
import { keptOfflineDates } from "@/lib/offlineDays";
import { useRecentPlaces } from "@/lib/recentPlaces";
import { currentAddress } from "@/lib/personalTabs";
import { ANCHOR_LABELS, hourPlan, useRuleSchedule } from "@/lib/ruleSchedule";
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

// The icons the app keeps for the places that have one on Pray and Learn. Other places show a plate with the mark.
const PLACE_ART: Record<string, string> = {
  "/pray?tab=daily": "pantocrator",
  "/pray?tab=daily&begin=morning": "pantocrator",
  "/pray?tab=daily&begin=evening": "theotokos",
  "/pray?tab=daily&begin=night": "lamentation",
  "/pray?tab=counter": "ladder",
  "/pray?tab=lectio": "transfiguration",
  "/pray?tab=lauds-west": "pantocrator",
  "/pray?tab=vespers-west": "theotokos",
  "/pray?tab=compline-west": "lamentation",
  "/learn?tab=welcome": "theophany",
  "/learn?tab=stories": "george",
  "/saints": "nicholas",
  "/saint-prayers": "pentecost",
};

// A plate's mark follows the place: the censer for services, the chalice for Communion, the Gospel book for
// reading, the dome for learning, the halo for the saints, the lamp for your own tools, the cross for the rest.
function plateMark(to: string, area: string): ReactNode {
  if (to.startsWith("/settings") || to === "/privacy" || to === "/download" || area === "App") return <Sliders aria-hidden />;
  if (area === "Services" || to.startsWith("/pray?tab=services")) return <CenserIcon />;
  if (to.startsWith("/pray?tab=communion")) return <ChaliceIcon />;
  if (area === "Read" || to.startsWith("/read")) return <GospelBookIcon />;
  if (/saint/.test(to)) return <SaintHaloIcon />;
  if (area === "Learn" || area === "Library") return <ChurchDomeIcon />;
  if (area === "Me") return <VigilLampIcon />;
  return <ThreeBarCrossIcon />;
}

function placeCard(place: { to: string; label: string; area: string }, line: string, corner?: ReactNode): ShelfCard {
  return { to: place.to, title: place.label, line, art: PLACE_ART[place.to], icon: plateMark(place.to, place.area), corner };
}

const HOUR_TITLES: Record<PrayerTime, string> = { morning: "Morning prayers", evening: "Evening prayers", night: "Night prayers" };
const HOUR_ART: Record<PrayerTime, string> = { morning: "pantocrator", evening: "theotokos", night: "lamentation" };
const ADDED_TO: Record<PrayerTime, string> = { morning: "In morning prayers", evening: "In evening prayers", night: "In night prayers" };

function displayTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const at = new Date();
  at.setHours(hours || 0, minutes || 0, 0, 0);
  return at.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

// The rule as it is prayed: the three hours, each at its moment, then the prayers the person added, in their order.
function useRuleCards(): ShelfCard[] {
  const schedule = useRuleSchedule();
  const added = useMyPrayers();
  const { settings } = useSettings();
  const now = new Date();
  const hours = HOURS.map((hour): ShelfCard => {
    const plan = hourPlan(schedule, hour);
    return {
      to: `/pray?tab=daily&begin=${hour}`,
      title: HOUR_TITLES[hour],
      line: plan.anchor === "time" ? `At ${displayTime(plan.time)}` : `${ANCHOR_LABELS[plan.anchor]}, ${displayTime(plan.time)}`,
      art: artAvoidingToday(HOUR_ART[hour], now, settings.calendarMode),
    };
  });
  const prayers = inPrayerOrder(added).map((prayer): ShelfCard => ({
    key: `added-${prayer.id}`,
    to: "/me?tab=rule#my-prayers",
    title: prayer.title,
    line: ADDED_TO[prayer.hour],
    icon: prayer.hour === "morning" ? <Sun aria-hidden /> : <Moon aria-hidden />,
  }));
  return [...hours, ...prayers];
}

type Offline = { dates: string[]; readers: Array<{ id: string; name: string }> };

// What the app keeps on this device to work with no signal: the coming days of the calendar, which
// OfflineDaysKeeper refills while online, and any reader whose recordings were all saved from Settings.
function useOfflineKept(): Offline | null {
  const { settings } = useSettings();
  const [kept, setKept] = useState<Offline | null>(null);
  useEffect(() => {
    let live = true;
    const refresh = async () => {
      const dates = await keptOfflineDates(settings.calendarMode);
      const readers: Offline["readers"] = [];
      for (const reader of READERS) {
        const total = readerClipUrls(reader.id).length;
        if (total && (await savedClipCount(reader.id)) >= total) readers.push({ id: reader.id, name: reader.name });
      }
      if (live) setKept({ dates, readers });
    };
    void refresh();
    const stop = onOfflineAudioChange(() => void refresh());
    return () => {
      live = false;
      stop();
    };
  }, [settings.calendarMode]);
  return kept;
}

function offlineCards(kept: Offline | null): ShelfCard[] {
  if (!kept) return [];
  const cards: ShelfCard[] = [];
  const last = kept.dates[kept.dates.length - 1];
  if (last) {
    cards.push({ to: "/read?read=daily", title: "Calendar and readings", line: `Through ${format(parseISO(last), "MMMM d")}`, icon: <GospelBookIcon /> });
  }
  for (const reader of kept.readers) {
    cards.push({ to: "/settings#reader", title: `${reader.name}'s recordings`, line: "The prayers read aloud", icon: <Volume aria-hidden /> });
  }
  return cards;
}

const FAVORITES_EMPTY = "Tap the star on any prayer to keep it here.";

// The full lists the shelf headings open: /me?view=favorites, /me?view=recent and /me?view=offline.
type MeView = "favorites" | "recent" | "offline";
const VIEW_TITLES: Record<MeView, string> = { favorites: "Favorites", recent: "Recently opened", offline: "Saved for offline" };
const isView = (value: string | null): value is MeView => value === "favorites" || value === "recent" || value === "offline";

function useRecent() {
  // Places opened before rule, names, journal and groups moved to Me were kept with their old addresses.
  return useRecentPlaces()
    .map((place) => ({ ...place, to: currentAddress(place.to) }))
    .filter((place, index, all) => all.findIndex((other) => other.to === place.to) === index);
}

function MeFullView({ view }: { view: MeView }) {
  const favorites = useFavorites();
  const recent = useRecent();
  const kept = useOfflineKept();
  const offline = offlineCards(kept);

  return (
    <div className={css.hub}>
      <PageHead title={VIEW_TITLES[view]} parent={{ to: "/me", label: "Me" }} className={css.intro} />
      {view === "favorites" ? (
        favorites.length ? (
          <ul className={css.list}>
            {favorites.map((favorite) => (
              <Row key={favorite.to} to={favorite.to} label={favorite.label} hint={favorite.area} trailing={<FavoriteStar to={favorite.to} label={favorite.label} />} />
            ))}
          </ul>
        ) : (
          <p className={css.empty}>{FAVORITES_EMPTY} Favorites also show on Today.</p>
        )
      ) : null}
      {view === "recent" ? (
        recent.length ? (
          <ul className={css.list}>
            {recent.map((place) => (
              <Row key={place.to} to={place.to} label={place.label} hint={`${place.area}, ${timeAgo(place.at).toLowerCase()}`} />
            ))}
          </ul>
        ) : (
          <p className={css.empty}>The prayers and pages you open show here.</p>
        )
      ) : null}
      {view === "offline" ? (
        <>
          {offline.length ? (
            <ul className={css.list}>
              {offline.map((card) => (
                <Row key={card.to} to={card.to} label={card.title} hint={card.line} />
              ))}
            </ul>
          ) : kept ? (
            <p className={css.empty}>Nothing is kept on this device yet.</p>
          ) : null}
          <p className={css.note}>
            While you are online the app keeps the next two weeks of the calendar and readings on this device. To hear the
            prayers read aloud with no signal, save a reader's recordings in <Link to="/settings#reader" className={css.noteLink}>Settings</Link>.
          </p>
        </>
      ) : null}
    </div>
  );
}

export function MeHub() {
  const [searchParams] = useSearchParams();
  const view = searchParams.get("view");
  return isView(view) ? <MeFullView key={view} view={view} /> : <MeShelves />;
}

// On a phone each shelf shows up to eight cards; its heading opens the whole list.
const SHELF_MAX = 8;

function MeShelves() {
  const favorites = useFavorites();
  const recent = useRecent();
  const rule = useRuleCards();
  const offline = offlineCards(useOfflineKept());

  return (
    <div className={css.hub}>
      <PageHead title={t("me.title")} className={css.intro} />

      <PatronOpening />

      <PrayerPartner />

      <MeShelf id="shelf-rule" title="Rule of prayer" to="/me?tab=rule" cards={rule.slice(0, SHELF_MAX)} />

      <MeShelf
        id="shelf-favorites"
        title="Favorites"
        to="/me?view=favorites"
        cards={favorites.slice(0, SHELF_MAX).map((favorite) => placeCard(favorite, favorite.area, <FavoriteStar to={favorite.to} label={favorite.label} />))}
        empty={{ icon: <Star aria-hidden />, line: FAVORITES_EMPTY }}
      />

      <MeShelf
        id="shelf-recent"
        title="Recently opened"
        to="/me?view=recent"
        cards={recent.slice(0, SHELF_MAX).map((place) => placeCard(place, `${place.area}, ${timeAgo(place.at).toLowerCase()}`))}
        empty={{ icon: <Clock aria-hidden />, line: "The prayers and pages you open show here." }}
      />

      {offline.length ? <MeShelf id="shelf-offline" title="Saved for offline" to="/me?view=offline" cards={offline} /> : null}

      <Section title="Yours">
        <ul className={css.twoColumns}>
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
