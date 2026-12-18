import type { ComponentType, ReactNode, SVGProps } from "react";
import { Bell, Calendar, Clock, Moon, Sun, Volume } from "@/components/icons";
import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import { FavoriteStar } from "@/components/app/FavoriteStar";
import { PageHead } from "@/components/app/PageHead";
import {
  CenserIcon,
  ChaliceIcon,
  ChurchDomeIcon,
  GospelBookIcon,
  IconPanelIcon,
  PrayerRopeIcon,
  SaintHaloIcon,
  ThreeBarCrossIcon,
  VigilLampIcon,
} from "@/components/app/OrthodoxMotifs";
import css from "./SectionLauncher.module.css";

// The app's own marks, drawn on a plain plate when a tile has no icon of its own.
const GLYPHS = {
  censer: CenserIcon,
  chalice: ChaliceIcon,
  church: ChurchDomeIcon,
  gospel: GospelBookIcon,
  panel: IconPanelIcon,
  rope: PrayerRopeIcon,
  saint: SaintHaloIcon,
  cross: ThreeBarCrossIcon,
  lamp: VigilLampIcon,
  bell: Bell,
  calendar: Calendar,
  clock: Clock,
  moon: Moon,
  sun: Sun,
  sound: Volume,
} satisfies Record<string, ComponentType<SVGProps<SVGSVGElement>>>;

export type TileGlyph = keyof typeof GLYPHS;

export type LauncherTile = {
  /** In-app link the tile opens, such as /pray?tab=services. */
  to: string;
  label: string;
  hint: string;
  /** How long it takes, as a short badge ("5 min"), when that is known. */
  duration?: string;
  /** The word on the lead card's button; "Begin" unless set. */
  cta?: string;
  /** The icon that pictures it, from public/icons/tiles (e.g. "pantocrator"). */
  art?: string;
  /** For a tile with no icon: the mark drawn on its plate. A cross unless set. */
  glyph?: TileGlyph;
};

export const tileArt = (key: string) => `/icons/tiles/${key}.webp`;

export type LauncherGroup = { title: string; tiles: LauncherTile[] };

// The starting screen of Pray, Read and Learn: an optional lead card (where you left off), then every practice as a
// grid of picture tiles, in a few groups.
export function SectionLauncher({ groups, lead }: { groups: LauncherGroup[]; lead?: LauncherTile | null }) {
  return (
    <div className={css.launcher}>
      {lead ? <LeadCard tile={lead} /> : null}
      {groups.map((group) => (
        <TileGroup key={group.title} group={group} />
      ))}
    </div>
  );
}

// Two across on a phone, three or four on wider screens. Each tile is its picture (an icon, or a plain plate with one
// of our marks) with the name on a solid band of the page colour across its foot, so the text reads the same in
// every theme.
function TileGroup({ group }: { group: LauncherGroup }) {
  return (
    <section aria-labelledby={groupId(group.title)}>
      <h2 id={groupId(group.title)} className={css.groupTitle}>
        {group.title}
      </h2>
      <ul className={css.grid}>
        {group.tiles.map((tile) => (
          <li key={tile.to} className={css.gridItem}>
            <Tile tile={tile} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Tile({ tile }: { tile: LauncherTile }) {
  const Glyph = GLYPHS[tile.glyph ?? "cross"];
  return (
    <Link to={tile.to} className={css.tile}>
      <span className={`icon-panel ${css.picture}`}>
        {tile.art ? (
          <img src={tileArt(tile.art)} alt="" loading="lazy" decoding="async" className={css.art} />
        ) : (
          <span className={css.plate} aria-hidden>
            <Glyph className={css.glyph} />
          </span>
        )}
        <span className={css.band}>
          <span className={css.tileName}>{tile.label}</span>
          {tile.hint ? <span className={css.tileHint}>{tile.hint}</span> : null}
          {tile.duration ? <span className={`meta-label ${css.tileDuration}`}>{tile.duration}</span> : null}
        </span>
      </span>
    </Link>
  );
}

// aria-labelledby takes a space-separated list of ids, so an id must not contain spaces ("Pray now" -> launcher-pray-now).
function groupId(title: string) {
  return `launcher-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

// The prayer for this hour, or where you left off: its icon uncropped, with the name and one button as the caption.
function LeadCard({ tile }: { tile: LauncherTile }) {
  const meta = tile.duration;
  return (
    <Link to={tile.to} className={css.lead}>
      <figure>
        {tile.art ? (
          <div className={css.leadArt}>
            <img
              src={tileArt(tile.art)}
              alt=""
              decoding="async"
              className={`icon-panel ${css.leadImage}`}
            />
          </div>
        ) : null}
        <figcaption className={tile.art ? css.leadCaption : `${css.leadCaption} ${css.leadCaptionRuled}`}>
          <span className={css.leadText}>
            <span className={css.leadTitle}>{tile.label}</span>
            {meta ? <span className={css.leadMeta}>{meta}</span> : null}
          </span>
          <span className={buttonVariants({ size: "lg" })}>{tile.cta ?? "Begin"}</span>
        </figcaption>
      </figure>
    </Link>
  );
}

/** The most recently opened practice in a section that is one of its tiles, for a "Continue" lead. */
export function continueTile(groups: LauncherGroup[], recent: { to: string }[]): LauncherTile | undefined {
  const tiles = groups.flatMap((group) => group.tiles);
  for (const place of recent) {
    const tile = tiles.find((item) => item.to === place.to);
    if (tile) return tile;
  }
  return undefined;
}

// Shown above an open practice: the shared page header, with the section as its parent and the practice's star.
/** actions: the page's own controls, shown before the favourite star. */
export function SectionBackBar({ backTo, backLabel, title, favoriteTo, actions }: { backTo: string; backLabel: string; title: string; favoriteTo?: string; actions?: ReactNode }) {
  return (
    <PageHead
      title={title}
      parent={{ to: backTo, label: backLabel }}
      actions={actions || favoriteTo ? <>{actions}{favoriteTo ? <FavoriteStar to={favoriteTo} label={title} /> : null}</> : undefined}
      className={css.intro}
    />
  );
}

// A section's plain name at the top of its starting screen, the same word as its tab.
export function LauncherIntro({ title }: { title: string }) {
  return <PageHead title={title} className={css.intro} />;
}
