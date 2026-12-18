import type { ReactNode } from "react";
import { useSettings } from "@/hooks/useSettings";
import { getTradition, isEasternCatholic } from "@/lib/tradition";
import { DailyPrayerFlow } from "@/components/app/DailyPrayerFlow";
import { InviteToPray, dailyPrayerInvitation } from "@/components/app/InviteToPray";
import { PrayerRule } from "@/components/app/PrayerRule";
import { PrayerBook } from "@/components/app/PrayerBook";
import { CommemorationList } from "@/components/app/CommemorationList";
import { COUNTER_HEAD_SLOT, JesusPrayerCounter } from "@/components/app/JesusPrayerCounter";
import { DailyReflection } from "@/components/app/DailyReflection";
import { PreparationChecklist } from "@/components/app/PreparationChecklist";
import { StillnessTimer } from "@/components/app/StillnessTimer";
import { ConfessionPrep } from "@/components/app/ConfessionPrep";
import { SleepMode } from "@/components/app/SleepMode";
import { CommunionPrep } from "@/components/app/CommunionPrep";
import { ServicesLibrary } from "@/components/app/ServicesLibrary";
import { PrayerGroups } from "@/components/app/PrayerGroups";
import { FamilyPrayer } from "@/components/app/FamilyPrayer";
import { RosaryGuide } from "@/components/app/RosaryGuide";
import { StationsGuide } from "@/components/app/StationsGuide";
import { PsalterReader } from "@/components/app/PsalterReader";
import { LectioDivina } from "@/components/app/LectioDivina";
import { WesternCompline, WesternEveningPrayer, WesternMorningPrayer } from "@/components/app/WesternCompline";
import { GREAT_FEASTS } from "@/content/greatFeasts";
import { feastDate } from "@/lib/churchGuide";
import { dayIcon } from "@/lib/dayIcon";
import { isoDate, type ChurchCalendar } from "@/lib/fastingSeasons";
import { NovenaTracker } from "@/components/app/NovenaTracker";
import { PrayerSearch } from "@/components/app/PrayerSearch";
import { LauncherIntro, SectionBackBar, SectionLauncher, type LauncherGroup, type LauncherTile, type TileGlyph } from "@/components/app/SectionLauncher";
import { t } from "@/i18n";
import { prayerMinutes } from "@/lib/prayerLength";
import css from "./PrayerHub.module.css";
import { isPersonalTab } from "@/lib/personalTabs";

export type PrayerTab = "daily" | "rule" | "family" | "prayers" | "names" | "services" | "groups" | "counter" | "prep" | "communion" | "journal" | "sleep" | "rosary" | "stations" | "lectio" | "compline-west" | "lauds-west" | "vespers-west" | "novena" | "psalter";

// Rule, names, journal and groups live under Me (/me?tab=names); Index renders them there with Me lit.
const ROSARY_TILE: LauncherTile = { to: "/pray?tab=rosary", glyph: "rope", label: "Rosary and Angelus", hint: "Western Rite devotions" };
const COMPLINE_WEST_TILE: LauncherTile = { to: "/pray?tab=compline-west", glyph: "lamp", label: "Western Compline", hint: "The Western prayer before sleep" };
const WESTERN_OFFICE: LauncherGroup = {
  title: "Pray now",
  tiles: [
    { to: "/pray?tab=lauds-west", art: "pantocrator", label: "Morning prayer", hint: "The Western morning office" },
    { to: "/pray?tab=vespers-west", art: "theotokos", label: "Evening prayer", hint: "With the Song of Mary" },
    { to: "/pray?tab=compline-west", art: "lamentation", label: "Compline", hint: "The Western prayer before sleep" },
  ],
};
// The Western office already uses the morning, evening and night icons, so the Byzantine hours show plain plates.
const BYZANTINE_GLYPHS: TileGlyph[] = ["sun", "lamp", "moon"];
const NOVENA_TILE: LauncherTile = { to: "/pray?tab=novena", glyph: "calendar", label: "Novenas", hint: "Nine days for one intention" };
const STATIONS_TILE: LauncherTile = { to: "/pray?tab=stations", glyph: "cross", label: "Way of the Cross", hint: "Fourteen stations, for Fridays and Lent" };
const PSALTER_TILE: LauncherTile = { to: "/pray?tab=psalter", glyph: "gospel", label: "Psalter", hint: "The psalms through the month" };

const launcher: LauncherGroup[] = [
  {
    title: "Pray now",
    tiles: [
      { to: "/pray?tab=daily&begin=morning", art: "pantocrator", label: "Morning prayers", hint: "Offer the day to God" },
      { to: "/pray?tab=daily&begin=evening", art: "theotokos", label: "Evening prayers", hint: "Give thanks, ask forgiveness" },
      { to: "/pray?tab=daily&begin=night", art: "lamentation", label: "Night prayers", hint: "Into Thy hands, O Lord" },
      { to: "/pray?tab=counter", art: "ladder", label: "Jesus Prayer", hint: "Prayer rope and stillness" },
      { to: "/pray?tab=lectio", art: "transfiguration", label: "Lectio Divina", hint: "Pray slowly with today's Gospel" },
    ],
  },
  // Tiles with no icon of their own take a picture kept for their address (lib/tilePictures) or a plate with a gold mark.
  {
    title: "With the Church",
    tiles: [
      { to: "/pray?tab=services", glyph: "censer", label: "Services", hint: "Compline, the Hours, Akathist, Panikhida" },
      { to: "/pray?tab=prayers", glyph: "gospel", label: "Prayer texts", hint: "Saints, meals, needs of the day" },
      { to: "/pray?tab=prep", glyph: "lamp", label: "Confession", hint: "Examine the heart" },
      { to: "/pray?tab=communion", glyph: "chalice", label: "Holy Communion", hint: "Before and after" },
    ],
  },
  {
    title: "At home",
    tiles: [
      { to: "/pray?tab=family", glyph: "church", label: "Family", hint: "Evening prayer and saint stories" },
      { to: "/pray?tab=sleep", glyph: "moon", label: "Sleep", hint: "Prayers for the night" },
    ],
  },
];

// Daily prayer times follow the chosen length.
function withDurations(groups: LauncherGroup[]): LauncherGroup[] {
  const minutes: Record<string, string> = {
    "/pray?tab=daily&begin=morning": `${prayerMinutes("morning")} min`,
    "/pray?tab=daily&begin=evening": `${prayerMinutes("evening")} min`,
    "/pray?tab=daily&begin=night": `${prayerMinutes("night")} min`,
    "/pray?tab=lectio": "10 min",
  };
  return groups.map((group) => ({ ...group, tiles: group.tiles.map((tile) => (minutes[tile.to] ? { ...tile, duration: minutes[tile.to] } : tile)) }));
}

// On one of the Twelve Great Feasts (or Pascha), the feast heads the "With the Church" list.
function feastTile(now: Date, calendar: ChurchCalendar): LauncherTile | null {
  const day = isoDate(now);
  const feast = GREAT_FEASTS.find((item) => isoDate(feastDate(item, now.getFullYear(), calendar)) === day);
  if (!feast) return null;
  // The feast's own icon, the one Today shows, when the day's icon is the feast's.
  const icon = dayIcon(now, calendar);
  return { to: `/feasts/${feast.slug}`, picture: icon.kind === "feast" ? icon.imageUrl : undefined, glyph: "cross", label: feast.name, hint: "Today's feast" };
}

const titles: Record<PrayerTab, string> = {
  daily: "Daily prayer",
  rule: "Rule of prayer",
  family: "Family",
  prayers: "Prayer texts",
  names: "Prayer list",
  services: "Services",
  groups: "Prayer groups",
  counter: "Jesus Prayer",
  sleep: "Sleep",
  prep: "Confession",
  communion: "Holy Communion",
  journal: "Journal",
  rosary: "Rosary and Angelus",
  stations: "Way of the Cross",
  lectio: "Lectio Divina",
  "compline-west": "Compline",
  "lauds-west": "Morning prayer",
  "vespers-west": "Evening prayer",
  novena: "Novenas",
  psalter: "Psalter",
};

const content: Record<PrayerTab, ReactNode> = {
  daily: <DailyPrayerFlow />,
  rule: <PrayerRule />,
  family: <FamilyPrayer />,
  prayers: <PrayerBook showRule={false} />,
  names: <CommemorationList />,
  services: <ServicesLibrary />,
  groups: <PrayerGroups />,
  counter: (
    <div className={css.pair}><JesusPrayerCounter /><StillnessTimer /></div>
  ),
  sleep: <SleepMode />,
  prep: (
    <div className={css.pair}><PreparationChecklist /><ConfessionPrep /></div>
  ),
  communion: <CommunionPrep />,
  journal: <DailyReflection />,
  rosary: <RosaryGuide />,
  stations: <StationsGuide />,
  lectio: <LectioDivina />,
  "compline-west": <WesternCompline />,
  "lauds-west": <WesternMorningPrayer />,
  "vespers-west": <WesternEveningPrayer />,
  novena: <NovenaTracker />,
  psalter: <PsalterReader />,
};

export function PrayerHub({ tab }: { tab: PrayerTab | null }) {
  const { settings } = useSettings();
  if (!tab) {
    // Western Rite: the Western office leads, and the Byzantine daily prayers follow as a plain list.
    const western = settings.westernRite && settings.jurisdiction !== "melkite" && settings.jurisdiction !== "ruthenian";
    const rosaryTile = isEasternCatholic(getTradition(settings)) ? { ...ROSARY_TILE, hint: "Latin devotions" } : ROSARY_TILE;
    const withWestern = (group: LauncherGroup) =>
      group.title === "With the Church" ? { ...group, tiles: [...group.tiles, rosaryTile, STATIONS_TILE, PSALTER_TILE, NOVENA_TILE] } : group;
    const groups: LauncherGroup[] = western
      ? [
          { ...launcher[0], tiles: [...WESTERN_OFFICE.tiles, ...launcher[0].tiles.slice(3)] },
          { title: "Byzantine daily prayers", tiles: launcher[0].tiles.slice(0, 3).map((tile, index) => ({ ...tile, art: undefined, glyph: BYZANTINE_GLYPHS[index] })) },
          ...launcher.slice(1).map(withWestern),
        ]
      : settings.westernRite
        ? launcher.map((group) => (group.title === "With the Church" ? { ...group, tiles: [...group.tiles, rosaryTile, STATIONS_TILE, PSALTER_TILE, COMPLINE_WEST_TILE, NOVENA_TILE] } : group))
        : launcher;
    // No lead card: Today already offers the prayers for the hour, so Pray opens with search and then the tiles.
    // Lectio Divina is a Latin method (Guigo II), offered to the Western Rite and to Eastern Catholics. The tab still
    // opens from a direct link.
    // For Eastern Catholics it goes last in "With the Church", after the Byzantine services; the Western Rite keeps it in Pray now.
    const easternCatholic = isEasternCatholic(getTradition(settings));
    const lectio = settings.westernRite || easternCatholic;
    const isLectio = (tile: LauncherGroup["tiles"][number]) => tile.to === "/pray?tab=lectio";
    const lectioTile = groups.flatMap((group) => group.tiles).find(isLectio);
    const withoutLectio = groups.map((group) => ({ ...group, tiles: group.tiles.filter((tile) => !isLectio(tile)) }));
    const offered = !lectio
      ? withoutLectio
      : easternCatholic && lectioTile
        ? withoutLectio.map((group) => (group.title === "With the Church" ? { ...group, tiles: [...group.tiles, lectioTile] } : group))
        : groups;
    const feast = feastTile(new Date(), settings.calendarMode);
    const listed = feast
      ? offered.map((group) => (group.title === "With the Church" ? { ...group, tiles: [feast, ...group.tiles] } : group))
      : offered;
    return (
      <div className={css.hub}>
        <LauncherIntro title={t("pray.title")} />
        <PrayerSearch />
        <SectionLauncher groups={withDurations(listed)} />
      </div>
    );
  }

  const personal = isPersonalTab(tab);
  return (
    <div className={css.practice}>
      <SectionBackBar backTo={personal ? "/me" : "/pray"} backLabel={personal ? "Me" : "Pray"} title={titles[tab]}
        favoriteTo={`${personal ? "/me" : "/pray"}?tab=${tab}`}
        // The counter puts its "Daily count" button here, beside the star, so the rope starts higher on a phone.
        actions={
          tab === "counter" ? <span id={COUNTER_HEAD_SLOT} className={css.headSlot} />
          // "Keep the evening prayers with me": a link that opens the same prayers on a friend's phone.
          : tab === "daily" ? <InviteToPray invitation={dailyPrayerInvitation} label="Invite" ariaLabel="Invite someone to pray these prayers with you" />
          : undefined
        }
      />
      {content[tab]}
    </div>
  );
}
