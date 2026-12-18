import { useEffect, useState } from "react";
import { useSettings } from "@/hooks/useSettings";
import { getTradition, isEasternCatholic } from "@/lib/tradition";
import { Link, useSearchParams } from "react-router";
import { SHARED_PRAYERS, WESTERN_PRAYERS, type SharedPrayer } from "@/content/sharedPrayers";
import { litanyOfHumility, LITANY_OF_HUMILITY_NOTE } from "@/content/litanyOfHumility";
import { ExternalLink, Star } from "@/components/icons";
import { prayerNarration } from "@/content/services/narration";
import { PRAYERS_FOR_NOW } from "@/content/prayersForNow";
import { clipUrl, useReader } from "@/lib/narration";
import { spokenText } from "@/lib/narrationText";
import { ListenButton } from "@/components/app/ListenButton";

import {
  Accordion,
  AccordionContent,
  AccordionItem,

  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PrayerRule } from "@/components/app/PrayerRule";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { PRAYER_FAVORITE_AREA, prayerFavoriteLink, toggleFavorite, useFavorites } from "@/lib/favorites";
import { classes } from "@/lib/classes";
import { prayerAnchor } from "@/lib/prayerSearch";
import { AddToMyPrayers } from "@/components/app/AddToMyPrayers";
import { BOOK_TITLES, type AddablePrayer } from "@/lib/myPrayers";
import { BOOK_FITS, SAINT_CATEGORY_FITS, SHARED_FITS, churchBookFit } from "@/lib/prayerPlacement";
import { bookPrayerPlace, isRubricLine, prayedLines, rubricText, useBookPrayers } from "@/lib/churchBooks";
import { CHURCH_BOOKS, type BookPrayer } from "@/content/churchBooks/types";
import css from "./PrayerBook.module.css";
import { morningTrinity, morningFather, morningTheotokos, morningAngel, morningPatron, eveningIntro, eveningFather, eveningChrist, eveningSpirit, eveningTheotokos, nightPrayer, theotokosShort, stMichaelInvocation, stMichaelBeforeWatch, stMichaelProtection, SAINT_PRAYERS, SAINT_FILTERS, sharedPrayerBasics, repentancePrayer, griefPrayer, absentFromLiturgyPrayer, thanksgivingPrayer, mercyPrayer, beforeMeals, afterMeals, ocaOccasions, favoritePrayerOptions, prayerSources } from "@/content/prayerBookTexts";

/** A prayer book block as a prayer that can be added to the daily prayers, by its id in prayerPlacement.ts. */
function bookPrayer(key?: string): AddablePrayer | null {
  return key && BOOK_FITS[key] ? { id: `book:${key}`, title: BOOK_TITLES[key] ?? key, fit: BOOK_FITS[key] } : null;
}

function sharedPrayer(id: string, title: string): AddablePrayer | null {
  return SHARED_FITS[id] ? { id: `shared:${id}`, title, fit: SHARED_FITS[id] } : null;
}

// Help choices and favorites show some prayers under their own ids; these are the same prayers as in the book.
const SAME_AS_BOOK: Record<string, string> = {
  repentance: "shared:repentance",
  thanksgiving: "shared:thanksgiving",
  mercy: "shared:mercy",
  "st-michael": "st-michael:invocation",
  "before-sleep": "night:before-sleep",
  theotokos: "saints:theotokos",
  "absent-from-liturgy": "shared:absent-from-liturgy",
  "absent-liturgy": "shared:absent-from-liturgy",
};

// Each prayer can be read aloud on its own, from the chosen reader's recording or the phone's voice. A recording
// made with the title said first is used when there is one; otherwise the recording of the lines alone, which is
// the same one the daily prayers play when this prayer is added to them.
function PrayerBlock({ id, title, lines, add }: { id?: string; title: string; lines: string[]; add?: AddablePrayer | null }) {
  const [reader] = useReader();
  const spoken = prayerNarration(title, lines);
  const part = { text: spokenText(spoken), audio: clipUrl(reader, spoken) ?? clipUrl(reader, lines) };
  return (
    <div id={id} className={classes(css.panel, css.tinted)} data-prayer={prayerAnchor(title)}>
      <div className={css.panelHeader}>
        <h3 className={css.panelTitle}>{title}</h3>
        <ListenButton name={title} parts={[part]} placement="end" className={css.listen} />
      </div>
      <div className={`scripture-text ${css.lines}`}>
        {lines.map((l, idx) => (
          <p key={idx}>{l}</p>
        ))}
      </div>
      <AddToMyPrayers prayer={add} className={css.addToPrayers} />
    </div>
  );
}

function SharedPrayerBlock({ prayer }: { prayer: SharedPrayer }) {
  const add = SAME_AS_BOOK[prayer.id] ? bookPrayer(SAME_AS_BOOK[prayer.id]) : sharedPrayer(prayer.id, prayer.title);
  return (
    <div className={classes(css.panel, css.tinted)} data-prayer={prayer.id}>
      <div className={css.panelHeader}>
        <p className={css.sharedTitle}>{prayer.title}</p>
        <ListenButton name={prayer.title} lines={prayer.lines} placement="end" className={css.listen} />
      </div>
      <p className={css.origin}>{prayer.origin}</p>
      <div className={`scripture-text ${css.lines} ${css.linesAfterNote}`}>
        {prayer.lines.map((line, index) => (
          <p key={index}>{line}</p>
        ))}
      </div>
      <AddToMyPrayers prayer={add} className={css.addToPrayers} />
    </div>
  );
}

// A prayer from one of the church prayer books, with its credit under it. The texts load when their part of the book
// is opened. Rubrics, kept in square brackets in the books' files, are shown as rubrics and are not read aloud.
function BookLines({ lines }: { lines: string[] }) {
  return (
    <div className={`scripture-text ${css.lines} ${css.bookLines}`}>
      {lines.map((line, index) =>
        isRubricLine(line) ? (
          <p key={index} className={classes("rubric", css.bookRubric)}>{rubricText(line)}</p>
        ) : (
          <p key={index}>{line}</p>
        ),
      )}
    </div>
  );
}

function BookCredit({ prayer }: { prayer: BookPrayer }) {
  return <p className={css.credit}>{CHURCH_BOOKS[prayer.book].credit}</p>;
}

function bookAddable(prayer: BookPrayer): AddablePrayer | null {
  const fit = churchBookFit(prayer);
  return fit ? { id: `churchbook:${prayer.id}`, title: prayer.title, fit } : null;
}

function BookPrayerBlock({ prayer }: { prayer: BookPrayer }) {
  const [reader] = useReader();
  const lines = prayedLines(prayer.lines);
  const spoken = prayerNarration(prayer.title, lines);
  const part = { text: spokenText(spoken), audio: clipUrl(reader, spoken) ?? clipUrl(reader, lines) };
  return (
    <div className={classes(css.panel, css.tinted)} data-prayer={prayer.id}>
      <div className={css.panelHeader}>
        <h3 className={css.panelTitle}>{prayer.title}</h3>
        <ListenButton name={prayer.title} parts={[part]} placement="end" className={css.listen} />
      </div>
      <BookLines lines={prayer.lines} />
      <BookCredit prayer={prayer} />
      <AddToMyPrayers prayer={bookAddable(prayer)} className={css.addToPrayers} />
    </div>
  );
}

/** The book prayers shown in one part of the prayer book. Prayers to a saint are shown with that saint instead. */
function BookPrayers({ section }: { section: string }) {
  const prayers = useBookPrayers(section === "western");
  const [searchParams] = useSearchParams();
  const find = searchParams.get("find");
  // The prayer search links to a book prayer by its id; the texts arrive after the part opens, so scroll once they do.
  useEffect(() => {
    if (!prayers || !find || !prayers.some((prayer) => prayer.id === find)) return;
    document.querySelector(`[data-prayer="${CSS.escape(find)}"]`)?.scrollIntoView({ block: "start" });
  }, [prayers, find]);
  if (!prayers) return null;
  return prayers
    .filter((prayer) => !prayer.saintId && bookPrayerPlace(prayer).section === section)
    .map((prayer) => <BookPrayerBlock key={prayer.id} prayer={prayer} />);
}

/** A saint's full prayer from a church prayer book, under the short invocation. */
function BookSaintPrayer({ saintId, western }: { saintId: string; western: boolean }) {
  const [reader] = useReader();
  const prayers = useBookPrayers(western);
  return (prayers ?? [])
    .filter((prayer) => prayer.saintId === saintId)
    .map((prayer) => {
      const lines = prayedLines(prayer.lines);
      return (
        <div key={prayer.id} className={css.bookSaint} data-prayer={prayer.id}>
          <div className={css.panelHeader}>
            <p className={css.sharedTitle}>{prayer.title}</p>
            <ListenButton
              name={prayer.title}
              parts={[{ text: spokenText(lines), audio: clipUrl(reader, lines) }]}
              placement="end"
              className={css.listen}
            />
          </div>
          <BookLines lines={prayer.lines} />
          <BookCredit prayer={prayer} />
          <AddToMyPrayers prayer={bookAddable(prayer)} className={css.addToPrayers} />
        </div>
      );
    });
}

function LinkRow({
  label,
  href,
  note,
}: {
  label: string;
  href: string;
  note?: string;
}) {
  // One tappable row in a divide-y list: the whole row opens the source.
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={css.linkRow}
    >
      <span className={css.linkText}>
        <span className={css.linkLabel}>{label}</span>
        {note ? <span className={css.linkNote}>{note}</span> : null}
      </span>
      <ExternalLink aria-hidden className={css.linkIcon} />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}


export function PrayerBook({ showRule = true }: { showRule?: boolean }) {
  const [saintFilter, setSaintFilter] = useState<string>("all");
  const [searchParams] = useSearchParams();
  const { settings } = useSettings();
  const forNowBase = PRAYERS_FOR_NOW[searchParams.get("for") ?? ""];
  // ?section= opens one part of the book and ?find= scrolls to one prayer in it, as the prayer search links to them.
  const section = searchParams.get("section") ?? undefined;
  const find = searchParams.get("find") ?? "";
  useEffect(() => {
    if (!section) return;
    const frame = requestAnimationFrame(() => {
      const part = document.getElementById(`prayer-section-${section}`);
      const target = (find && part?.querySelector(`[data-prayer="${CSS.escape(find)}"]`)) || part;
      target?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [section, find]);
  // Latin devotions such as the Litany of Humility appear only for those who pray the Western Rite.
  const forNow =
    forNowBase && !settings.westernRite
      ? { ...forNowBase, prayers: forNowBase.prayers.filter((prayer) => prayer.id !== "litany-of-humility") }
      : forNowBase;
  const favorites = useFavorites();
  const allowedCats =
    SAINT_FILTERS.find((f) => f.id === saintFilter)?.cats ??
    SAINT_FILTERS[0].cats;
  // Saints venerated by one Church only (such as St. Alexis Toth) are left out for Eastern Catholics.
  const easternCatholic = isEasternCatholic(getTradition(settings));
  const filteredSaints = SAINT_PRAYERS.filter(
    (p) => allowedCats.includes(p.category) && !(easternCatholic && p.churches?.length),
  );
  // Prayers starred as Favorites, most recent first. A favorite's link (?prayer=id) shows that prayer first.
  const isFavoritePrayer = (id: string) => favorites.some((favorite) => favorite.to === prayerFavoriteLink(id));
  const openedId = searchParams.get("prayer");
  const opened = favoritePrayerOptions.find((prayer) => prayer.id === openedId);
  const favoritePrayers = favorites
    .map((favorite) => favoritePrayerOptions.find((prayer) => prayerFavoriteLink(prayer.id) === favorite.to))
    .filter((prayer): prayer is (typeof favoritePrayerOptions)[number] => !!prayer && prayer !== opened);
  const shownPrayers = opened ? [opened, ...favoritePrayers] : favoritePrayers;
  useEffect(() => {
    if (opened) document.getElementById(`favorite-prayer-${opened.id}`)?.scrollIntoView({ block: "start" });
  }, [opened]);

  return (
    <div className={css.page}>
      {forNow ? (
        <Card role="region" aria-labelledby="for-now-title" className={css.card}>
          <h2 id="for-now-title" className={css.forNowTitle}>{forNow.title}</h2>
          <p className={css.forNowLead}>{forNow.first}</p>
          <div className={classes(css.stack, css.spaced)}>
            {forNow.prayers.map((prayer) => (
              <SharedPrayerBlock key={prayer.id} prayer={prayer} />
            ))}
          </div>
        </Card>
      ) : null}
      {showRule && !forNow ? <PrayerRule /> : null}

      <Card role="region" aria-labelledby="prayer-favorites-title" className={css.card}>
        <div className={css.header}>
          <div>
            <h2 id="prayer-favorites-title" className={css.sectionTitle}>Favorites</h2>
            <p className={css.lead}>
              Star a prayer to keep its full text here. It also appears in Favorites on Me and Today.
            </p>
          </div>
        </div>
        <Separator className={css.separator} />
        <div className={css.pins}>
          {favoritePrayerOptions.map((prayer) => {
            const active = isFavoritePrayer(prayer.id);
            return (
              <button
                key={prayer.id}
                type="button"
                aria-pressed={active}
                aria-label={active ? `Remove ${prayer.title} from favorites` : `Add ${prayer.title} to favorites`}
                title={active ? "In your favorites" : "Add to favorites"}
                className={css.pinRow}
                onClick={() =>
                  toggleFavorite({ to: prayerFavoriteLink(prayer.id), label: prayer.title, area: PRAYER_FAVORITE_AREA })
                }
              >
                <span className={css.pinLabel}>{prayer.title}</span>
                <Star aria-hidden className={css.pinStar} fill={active ? "currentColor" : "none"} />
              </button>
            );
          })}
        </div>
        {shownPrayers.length ? (
          <div className={classes(css.stack, css.spaced)}>
            {shownPrayers.map((prayer) => (
              <PrayerBlock
                key={prayer.id}
                id={`favorite-prayer-${prayer.id}`}
                title={prayer.title}
                lines={prayer.lines}
                add={SAME_AS_BOOK[prayer.id] ? bookPrayer(SAME_AS_BOOK[prayer.id]) : sharedPrayer(prayer.id, prayer.title)}
              />
            ))}
          </div>
        ) : null}
      </Card>

      <Card className={css.card}>
        <div className={css.header}>
          <div>
            <h2 className={css.sectionTitle}>Prayers</h2>

            <p className={css.lead}>
              The daily prayers, with links to Orthodox sources for other occasions.
            </p>
          </div>
        </div>

        <Separator className={css.separator} />

        <Accordion type="single" collapsible className={css.accordion} defaultValue={section} key={section ?? "book"}>
          <AccordionItem value="shared" id="prayer-section-shared" className={css.item}>
            <AccordionTrigger className={classes(css.trigger, css.tinted)}>
              <span>Shared Christian basics</span>
            </AccordionTrigger>
            <AccordionContent className={css.content}>
              <div className={css.stack}>
                <div className={css.panel}>
                  <p className={css.panelText}>
                    The Lord's Prayer, Jesus Prayer, and Scripture prayer here use standard Orthodox wording. The short repentance, grief, thanksgiving, mercy, and away-from-Liturgy prayers below are original devotional aids, not replacements for parish prayer books or services.
                  </p>
                </div>
                <PrayerBlock title="Common starting prayers" lines={sharedPrayerBasics} />
                <PrayerBlock title="Repentance" lines={repentancePrayer} add={bookPrayer("shared:repentance")} />
                <PrayerBlock title="Grief and hope" lines={griefPrayer} add={bookPrayer("shared:grief")} />
                <PrayerBlock title="Thanksgiving" lines={thanksgivingPrayer} add={bookPrayer("shared:thanksgiving")} />
                <PrayerBlock title="Mercy today" lines={mercyPrayer} add={bookPrayer("shared:mercy")} />
                <PrayerBlock title="When I cannot be at Liturgy" lines={absentFromLiturgyPrayer} add={bookPrayer("shared:absent-from-liturgy")} />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="catholic-orthodox" id="prayer-section-catholic-orthodox" className={classes(css.item, css.itemSpaced)}>
            <AccordionTrigger className={classes(css.trigger, css.tinted)}>
              <span>Shared by Catholics and Orthodox</span>
            </AccordionTrigger>
            <AccordionContent className={css.content}>
              <div className={css.stack}>
                <p className={css.intro}>
                  Prayers from the centuries before East and West divided. Both Churches still pray them.
                </p>
                {SHARED_PRAYERS.map((prayer) => (
                  <SharedPrayerBlock key={prayer.id} prayer={prayer} />
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          {settings.westernRite ? (
          <AccordionItem value="western" id="prayer-section-western" className={classes(css.item, css.itemSpaced)}>
            <AccordionTrigger className={classes(css.trigger, css.tinted)}>
              <span>Western prayers and the Western Rite</span>
            </AccordionTrigger>
            <AccordionContent className={css.content}>
              <div className={css.stack}>
                <p className={css.intro}>
                  Prayers of the Latin West. Western Rite Orthodox parishes, received into Orthodoxy since 1958, keep many of them, and Catholics pray them too. Practice differs between parishes, so follow yours.
                </p>
                <SharedPrayerBlock
                  prayer={{ id: "litany-of-humility", title: "Litany of Humility", origin: LITANY_OF_HUMILITY_NOTE, lines: litanyOfHumility }}
                />
                {WESTERN_PRAYERS.map((prayer) => (
                  <SharedPrayerBlock key={prayer.id} prayer={prayer} />
                ))}
                <BookPrayers section="western" />
                <Link
                  to="/pray?tab=psalter"
                  className={css.devotionLink}
                >
                  The Psalter
                </Link>
                <Link
                  to="/pray?tab=services"
                  className={css.devotionLink}
                >
                  The Litany and the offices for the dying and the departed
                </Link>
                <Link
                  to="/pray?tab=rosary"
                  className={css.devotionLink}
                >
                  The Rosary, the Angelus and the Regina Caeli
                </Link>
                <Link
                  to="/pray?tab=stations"
                  className={css.devotionLink}
                >
                  The Way of the Cross
                </Link>
              </div>
            </AccordionContent>
          </AccordionItem>
          ) : null}

          <AccordionItem value="st-michael" id="prayer-section-st-michael" className={classes(css.item, css.itemSpaced)}>
            <AccordionTrigger className={css.trigger}>
              <span>St. Michael the Archangel</span>
            </AccordionTrigger>
            <AccordionContent className={css.content}>
              <div className={css.stack}>
                <div className={css.panel}>
                  <h3 className={css.panelTitle}>
                    Patron of Nepsis Shield
                  </h3>
                  <p className={css.panelText}>
                    These short prayers ask St. Michael's intercession and are written as devotional aids for watchfulness, duty, protection, and mercy. For full hymn texts, use the official Orthodox links below.
                  </p>
                  <div className={css.links}>
                    <Button asChild variant="outline" size="sm" className={css.outlined}>
                      <a
                        href="https://www.oca.org/saints/troparia/2021/11/08/103244-synaxis-of-the-archangel-michael-and-the-other-bodiless-powers"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Synaxis hymn texts (OCA)
                        <ExternalLink />
                      </a>
                    </Button>
                    <Button asChild variant="outline" size="sm" className={css.outlined}>
                      <a
                        href="https://www.oca.org/saints/lives/2021/11/08/103244-synaxis-of-the-archangel-michael-and-the-other-bodiless-powers"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Life & feast note (OCA)
                        <ExternalLink />
                      </a>
                    </Button>
                  </div>
                </div>
                <PrayerBlock title="Invocation" lines={stMichaelInvocation} add={bookPrayer("st-michael:invocation")} />
                <PrayerBlock title="Before watch or duty" lines={stMichaelBeforeWatch} add={bookPrayer("st-michael:before-watch")} />
                <PrayerBlock title="Protection without hatred" lines={stMichaelProtection} add={bookPrayer("st-michael:protection")} />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="morning" id="prayer-section-morning" className={classes(css.item, css.itemSpaced)}>
            <AccordionTrigger className={classes(css.trigger, css.tinted)}>
              <span>Morning</span>
            </AccordionTrigger>
            <AccordionContent className={css.content}>
              <div className={css.stack}>
                <PrayerBlock title="Morning Prayers" lines={morningTrinity} add={bookPrayer("morning:trinity")} />
                <PrayerBlock title="To the Father" lines={morningFather} add={bookPrayer("morning:father")} />
                <PrayerBlock title="To the Theotokos" lines={morningTheotokos} add={bookPrayer("morning:theotokos")} />
                <PrayerBlock title="To the Guardian Angel" lines={morningAngel} add={bookPrayer("morning:angel")} />
                <PrayerBlock title="To one's Patron Saint" lines={morningPatron} add={bookPrayer("morning:patron")} />
                <BookPrayers section="morning" />

                <Button
                  asChild
                  variant="outline"
                  className={`btn-wrap ${css.outlined}`}
                >
                  <a
                    href="https://www.oca.org/orthodoxy/prayers/morning-prayers"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Full Morning Prayers (OCA)
                  </a>
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="day" id="prayer-section-day" className={classes(css.item, css.itemSpaced)}>
            <AccordionTrigger className={classes(css.trigger, css.tinted)}>
              <span>Through the day</span>
            </AccordionTrigger>
            <AccordionContent className={css.content}>
              <div className={css.stack}>
                <BookPrayers section="day" />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="evening" id="prayer-section-evening" className={classes(css.item, css.itemSpaced)}>
            <AccordionTrigger className={classes(css.trigger, css.tinted)}>
              <span>Evening</span>
            </AccordionTrigger>
            <AccordionContent className={css.content}>
              <div className={css.stack}>
                <PrayerBlock title="Evening Prayers" lines={eveningIntro} add={bookPrayer("evening:intro")} />
                <PrayerBlock title="To the Father" lines={eveningFather} add={bookPrayer("evening:father")} />
                <PrayerBlock title="To Jesus Christ" lines={eveningChrist} add={bookPrayer("evening:christ")} />
                <PrayerBlock title="To the Holy Spirit" lines={eveningSpirit} add={bookPrayer("evening:spirit")} />
                <PrayerBlock title="To the Virgin Theotokos" lines={eveningTheotokos} add={bookPrayer("evening:theotokos")} />

                <Button
                  asChild
                  variant="outline"
                  className={`btn-wrap ${css.outlined}`}
                >
                  <a
                    href="https://www.oca.org/orthodoxy/prayers/evening-prayers"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Full Evening Prayers (OCA)
                  </a>
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="night" id="prayer-section-night" className={classes(css.item, css.itemSpaced)}>
            <AccordionTrigger className={classes(css.trigger, css.tinted)}>
              <span>Night / before sleep</span>
            </AccordionTrigger>
            <AccordionContent className={css.content}>
              <div className={css.stack}>
                <PrayerBlock title="Before sleep" lines={nightPrayer} add={bookPrayer("night:before-sleep")} />
                <BookPrayers section="night" />
                <Button
                  asChild
                  variant="outline"
                  className={`btn-wrap ${css.outlined}`}
                >
                  <a
                    href="https://www.goarch.org/-/prayers-before-sleep"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    More prayers before sleep (GOARCH)
                  </a>
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="occasions" id="prayer-section-occasions" className={classes(css.item, css.itemSpaced)}>
            <AccordionTrigger className={classes(css.trigger, css.tinted)}>
              <span>Occasions and needs</span>
            </AccordionTrigger>
            <AccordionContent className={css.content}>
              <div className={css.stack}>
                <div className={classes(css.panel, css.tinted)}>
                  <h3 className={css.panelTitle}>
                    Official sources (OCA)
                  </h3>
                  <div className={css.rows}>
                    {ocaOccasions.map((x) => (
                      <LinkRow key={x.href} label={x.label} href={x.href} note={x.note} />
                    ))}
                  </div>
                </div>
                <BookPrayers section="occasions" />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="communion" id="prayer-section-communion" className={classes(css.item, css.itemSpaced)}>
            <AccordionTrigger className={classes(css.trigger, css.tinted)}>
              <span>More sources</span>
            </AccordionTrigger>
            <AccordionContent className={css.content}>
              <div className={css.stack}>
                {prayerSources.map((group) => (
                  <div
                    key={group.group}
                    className={classes(css.panel, css.tinted)}
                  >
                    <h3 className={css.panelTitle}>
                      {group.group}
                    </h3>
                    <div className={css.rows}>
                      {group.items.map((x) => (
                        <LinkRow key={x.href} label={x.label} href={x.href} note={x.note} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="meals" id="prayer-section-meals" className={classes(css.item, css.itemSpaced)}>
            <AccordionTrigger className={classes(css.trigger, css.tinted)}>
              <span>Meals</span>
            </AccordionTrigger>
            <AccordionContent className={css.content}>
              <div className={css.stack}>
                <PrayerBlock title="Before meals" lines={beforeMeals} />
                <PrayerBlock title="After meals" lines={afterMeals} />
                <BookPrayers section="meals" />

                <Button
                  asChild
                  variant="outline"
                  className={`btn-wrap ${css.outlined}`}
                >
                  <a
                    href="https://www.oca.org/orthodoxy/prayers/before-and-after-meals"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Source: Before & After Meals (OCA)
                  </a>
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="saints" id="prayer-section-saints" className={classes(css.item, css.itemSpaced)}>
            <AccordionTrigger className={classes(css.trigger, css.tinted)}>
              <span>Saints & intercessions</span>
            </AccordionTrigger>
            <AccordionContent className={css.content}>
              <div className={css.stack}>
                <div className={css.panel}>
                  <p className={css.panelText}>
                    These are Byzantine invocations and quick prayers you can say any time. For full hymn texts (troparia/kontakia) and lives, open the official OCA links.
                  </p>

                  <div className={css.links}>
                    <Button asChild variant="outline" size="sm" className={css.outlined}>
                      <a
                        href="https://www.oca.org/saints/troparia"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Troparia & Kontakia (OCA)
                        <ExternalLink />
                      </a>
                    </Button>
                    <Button asChild variant="outline" size="sm" className={css.outlined}>
                      <a
                        href="https://www.oca.org/saints/lives"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Lives of the Saints (OCA)
                        <ExternalLink />
                      </a>
                    </Button>
                  </div>
                </div>

                <PrayerBlock title="Short prayers to the Theotokos" lines={theotokosShort} add={bookPrayer("saints:theotokos")} />

                <div className={classes(css.panel, css.tinted)}>
                  <p className={css.browseTitle}>
                    Browse
                  </p>
                  <ToggleGroup
                    type="single"
                    value={saintFilter}
                    onValueChange={(v) => v && setSaintFilter(v)}
                    className={css.filters}
                  >
                    {SAINT_FILTERS.map((f) => (
                      <ToggleGroupItem
                        key={f.id}
                        value={f.id}
                        className={css.filter}
                      >
                        {f.label}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                  <p className={css.filterCount}>
                    Showing {filteredSaints.length}.
                  </p>
                </div>

                <div className={css.saints}>
                  {filteredSaints.map((p) => (
                    <div
                      key={p.id}
                      className={classes(css.panel, css.tinted)}
                      data-prayer={p.id}
                    >
                      <div className={css.saintHeader}>
                        <div className={css.saintText}>
                          <p className={css.saintName}>
                            {p.title}
                          </p>
                          {p.subtitle ? (
                            <p className={css.saintSubtitle}>
                              {p.subtitle}
                            </p>
                          ) : null}
                        </div>
                        <ListenButton name={p.title} lines={p.lines} placement="end" className={css.listen} />
                      </div>

                      <div className={`scripture-text ${css.lines} ${css.linesAfterNote}`}>
                        {p.lines.map((l, idx) => (
                          <p key={idx}>{l}</p>
                        ))}
                      </div>

                      <AddToMyPrayers prayer={{ id: `saint:${p.id}`, title: p.title, fit: SAINT_CATEGORY_FITS[p.category] }} className={css.addToPrayers} />

                      <BookSaintPrayer saintId={p.id} western={settings.westernRite} />

                      {p.ocaTroparionUrl ? (
                        <Button
                          asChild
                          variant="outline"
                          className={classes(css.outlined, css.troparion)}
                        >
                          <a
                            href={p.ocaTroparionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Troparion & Kontakion (OCA)
                            <ExternalLink />
                          </a>
                        </Button>
                      ) : null}
                    </div>
                  ))}
                </div>

                <BookPrayers section="saints" />

                <div className={css.panel}>
                  <p className={css.panelText}>
                    For your patron saint, you can also use the “To one's Patron Saint” prayer in the Morning section and say the saint's name.
                  </p>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Card>
    </div>
  );
}