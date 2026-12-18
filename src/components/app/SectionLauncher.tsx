import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import { FavoriteStar } from "@/components/app/FavoriteStar";
import { PageHead } from "@/components/app/PageHead";
import { classes } from "@/lib/classes";
import { goldMark, pictureFor, type GoldMark } from "@/lib/tilePictures";
import css from "./SectionLauncher.module.css";

// The gold mark on a tile's plate when the place has no picture. The names are the tiles' own; the marks are objects
// only (a censer, a lamp, a cross), never a holy figure, so a saint or an icon panel shows the cross.
const GLYPHS = {
  censer: "censer",
  chalice: "chalice",
  church: "church",
  gospel: "gospel",
  panel: "cross",
  rope: "rope",
  saint: "cross",
  cross: "cross",
  lamp: "lamp",
  bell: "bell",
  calendar: "calendar",
  clock: "clock",
  moon: "moon",
  sun: "sun",
  sound: "bells",
} satisfies Record<string, GoldMark>;

export type TileGlyph = keyof typeof GLYPHS;

export const glyphMark = (glyph: TileGlyph | undefined): GoldMark => GLYPHS[glyph ?? "cross"];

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
  /** A picture by its full address, such as the feast's own icon from public/icons/days. */
  picture?: string;
  /** For a tile with no picture: the gold mark on its plate. A cross unless set. */
  glyph?: TileGlyph;
};

/** A tile's picture: its own icon, else the one kept for its address (lib/tilePictures), else none. */
export const tilePicture = (tile: LauncherTile) => (tile.art ? tileArt(tile.art) : tile.picture ?? pictureFor(tile.to));

/**
 * A picture that falls back to a plate with a gold mark when there is none or its file is missing. Decorative: the
 * place's name is always written beside it.
 */
export function TilePicture({ src, mark, artClass, plateClass, markClass }: { src?: string; mark: GoldMark; artClass: string; plateClass: string; markClass: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (src && !failed) return <img src={src} alt="" loading="lazy" decoding="async" className={artClass} onError={() => setFailed(true)} />;
  return (
    <span className={plateClass} aria-hidden>
      <img src={goldMark(mark)} alt="" decoding="async" className={markClass} />
    </span>
  );
}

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

// Two across on a phone, three or four on wider screens. Each tile is its picture (an icon, a painting, or a framed
// plate with a gold mark) with the name on a solid band of the page colour across its foot.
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
  return (
    <Link to={tile.to} className={css.tile}>
      <span className={classes("icon-panel", css.picture)}>
        <TilePicture src={tilePicture(tile)} mark={glyphMark(tile.glyph)} artClass={css.art} plateClass={css.plate} markClass={css.glyph} />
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
  const art = tilePicture(tile);
  return (
    <Link to={tile.to} className={css.lead}>
      <figure>
        {art ? (
          <div className={css.leadArt}>
            <img
              src={art}
              alt=""
              decoding="async"
              className={`icon-panel ${css.leadImage}`}
            />
          </div>
        ) : null}
        <figcaption className={art ? css.leadCaption : `${css.leadCaption} ${css.leadCaptionRuled}`}>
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
