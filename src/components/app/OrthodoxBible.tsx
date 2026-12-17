import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { VerseFathers } from "@/components/app/VerseFathers";
import { ChevronDown, ChevronLeft, ChevronRight, ExternalLink } from "@/components/icons";
import { BIBLE_BOOKS, getBookByName } from "@/lib/bible/books";
import {
  apiNameForBook,
  effectiveBase,
  translationForBook,
  type BaseTranslation,
  type TextTranslation,
} from "@/lib/bible/osb";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ReaderFontSizeSlider } from "@/components/app/ReaderFontSizeSlider";
import {
  getStoredItem,
  removeStoredItem,
  restoreStoredSnapshot,
  setStoredItem,
  snapshotStored,
} from "@/lib/deviceStorage";
import { insertAt, toastUndo } from "@/lib/undoToast";
import { TextSkeleton } from "@/components/app/TextSkeleton";
import { useCopied } from "@/hooks/useCopied";
import { toast } from "sonner";
import { fetchJsonCached } from "@/lib/privacyFetch";
import { fetchBollsChapter, resolveBollsBookId } from "@/lib/bible/bolls";
import { classes } from "@/lib/classes";
import { BibleBookmarksPanel } from "@/components/app/BibleBookmarksPanel";
import { bibleApiUrl, bookmarksKey, lastReadKey, saveEnabledKey, LAST_READ_TTL_MS, BOOKMARKS_TTL_MS, splitBookChapter, isInteractiveTarget, prefsKey, normalizeRefForBolls, bollsSlugForBase, sortBookmarks, type BibleApiVerse, type BibleApiResponse, type BookmarkItem, type BookmarkSort, type FallbackSource, type ReadPrefs } from "@/lib/bible/reader";
import css from "./OrthodoxBible.module.css";

const ORTHODOX_DEFAULT_KEY = "bible:orthodox-default:v1";

/** Bolls has the NKJV and Brenton's LXX, which bible-api lacks; for those two it is tried first. */
function bollsFirst(base: TextTranslation) {
  return base === "nkjv" || base === "lxx";
}

export function OrthodoxBible() {
  // OSB-aligned mode (book list), public text sources
  const [base, setBase] = useState<BaseTranslation>("orthodox");

  // Browse mode
  const [bookName, setBookName] = useState("John");
  const [chapter, setChapter] = useState(1);

  // Reference mode
  const [refInput, setRefInput] = useState("John 3:16");
  const [refSubmitted, setRefSubmitted] = useState("John 3:16");

  const [tab, setTab] = useState<"browse" | "reference" | "bookmarks">("browse");
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [saveEnabled, setSaveEnabled] = useState(true);
  const [memorizeMode, setMemorizeMode] = useState(false);

  // Reader preferences
  const [prefs, setPrefs] = useState<ReadPrefs>({ fontSize: 16, lineWidth: "normal" });

  // Bookmarks UX
  const [bookmarkQuery, setBookmarkQuery] = useState("");
  const [bookmarkSort, setBookmarkSort] = useState<BookmarkSort>("recent");

  // Track which upstream source was used for the currently displayed passage.
  const [browseSource, setBrowseSource] = useState<FallbackSource>("bible-api");
  const [refSource, setRefSource] = useState<FallbackSource>("bible-api");

  const book = useMemo(() => getBookByName(bookName), [bookName]);
  const apiBookName = apiNameForBook(book);
  const translation = translationForBook(book, base);

  useEffect(() => {
    const saved = getStoredItem<boolean>(saveEnabledKey());
    setSaveEnabled(saved ?? true);

    const savedPrefs = getStoredItem<ReadPrefs>(prefsKey());
    if (savedPrefs?.fontSize) {
      setPrefs({
        fontSize: Math.max(14, Math.min(22, savedPrefs.fontSize)),
        lineWidth: savedPrefs.lineWidth === "wide" ? "wide" : "normal",
      });
    }

    const last = getStoredItem<{
      base?: BaseTranslation;
      bookName?: string;
      chapter?: number;
      ref?: string;
    }>(lastReadKey());

    // The LXX + NKJV default arrived later; readers who were simply on the old NKJV default move to it once.
    const movedToOrthodox = getStoredItem<boolean>(ORTHODOX_DEFAULT_KEY);
    if (last?.base) setBase(!movedToOrthodox && last.base === "nkjv" ? "orthodox" : last.base);
    if (!movedToOrthodox) setStoredItem(ORTHODOX_DEFAULT_KEY, true);
    if (last?.bookName) setBookName(last.bookName);
    if (typeof last?.chapter === "number") setChapter(Math.max(1, last.chapter));
    if (last?.ref) {
      setRefInput(last.ref);
      setRefSubmitted(last.ref);
    }

    // Explicit deep links take precedence over the last saved reading.
    const url = new URL(window.location.href);
    const deepRef = url.searchParams.get("ref");
    const deepBase = url.searchParams.get("base");
    if (deepRef?.trim()) {
      setTab("reference");
      setRefInput(deepRef);
      setRefSubmitted(deepRef);
      if (deepBase === "orthodox" || deepBase === "kjv" || deepBase === "web" || deepBase === "nkjv" || deepBase === "lxx") setBase(deepBase);
      url.searchParams.delete("ref");
      url.searchParams.delete("base");
      window.history.replaceState(window.history.state, "", url.toString());
    }

    const savedBookmarks = getStoredItem<BookmarkItem[]>(bookmarksKey());
    setBookmarks(savedBookmarks ?? []);
  }, []);

  useEffect(() => {
    setStoredItem(saveEnabledKey(), saveEnabled);
    if (!saveEnabled) {
      removeStoredItem(lastReadKey());
      removeStoredItem(bookmarksKey());
      removeStoredItem(prefsKey());
    }
  }, [saveEnabled]);

  useEffect(() => {
    setStoredItem(prefsKey(), prefs, { ttlMs: 1000 * 60 * 60 * 24 * 365 });
  }, [prefs]);

  useEffect(() => {
    if (!saveEnabled) return;
    setStoredItem(
      lastReadKey(),
      { base, bookName, chapter, ref: refSubmitted },
      { ttlMs: LAST_READ_TTL_MS },
    );
  }, [base, bookName, chapter, refSubmitted, saveEnabled]);

  useEffect(() => {
    if (!saveEnabled) return;
    setStoredItem(bookmarksKey(), bookmarks, { ttlMs: BOOKMARKS_TTL_MS });
  }, [bookmarks, saveEnabled]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (isInteractiveTarget(e.target) || e.altKey || e.ctrlKey || e.metaKey) return;
      if (tab !== "browse" || !(e.target instanceof HTMLElement) || !e.target.closest("[data-bible-reader]")) return;
      if (e.key.toLowerCase() === "j") {
        e.preventDefault();
        setChapter((c) => Math.max(1, c - 1));
      }
      if (e.key.toLowerCase() === "k") {
        e.preventDefault();
        setChapter((c) => c + 1);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tab]);

  const browseRef = `${apiBookName} ${chapter}`;
  const browseUrl = useMemo(
    () => bibleApiUrl(browseRef, translation),
    [browseRef, translation],
  );

  const browseQuery = useQuery({
    queryKey: ["bible", "browse", apiBookName, chapter, translation, base],

    queryFn: async () => {
      const textBase = effectiveBase(book, base);
      const fromBolls = async () => {
        const slug = bollsSlugForBase(textBase);
        const id = await resolveBollsBookId(slug, [apiBookName, bookName]);
        if (!id) throw new Error("Book not available in this translation");
        const verses = await fetchBollsChapter(slug, id, chapter);
        setBrowseSource("bolls");
        return {
          reference: `${bookName} ${chapter}`,
          translation_id: slug,
          translation_name: slug,
          verses: verses.map((v) => ({ book_name: bookName, chapter, verse: v.verse, text: v.text })),
        } satisfies BibleApiResponse;
      };
      const fromBibleApi = async () => {
        const data = await fetchJsonCached<BibleApiResponse>(browseUrl, undefined, {
          key: `cache:bible-api:${browseUrl}`,
          ttlMs: 1000 * 60 * 60 * 48,
          keep: true,
        });
        setBrowseSource("bible-api");
        return data;
      };
      if (bollsFirst(textBase) && !book?.forceTranslation) {
        try {
          return await fromBolls();
        } catch {
          return fromBibleApi();
        }
      }
      try {
        return await fromBibleApi();
      } catch (e) {
        // Fallback to Bolls for chapters (best-effort).
        try {
          return await fromBolls();
        } catch {
          throw e;
        }
      }
    },
    enabled: Boolean(apiBookName),
  });

  const refBook = useMemo(() => {
    const parsed = normalizeRefForBolls(refSubmitted);
    if (!parsed) return /^psalms?\b/i.test(refSubmitted.trim()) ? getBookByName("Psalms") : undefined;
    return getBookByName(parsed.candidates[parsed.candidates.length - 1]) ?? getBookByName(parsed.candidates[0]);
  }, [refSubmitted]);
  const refBase = effectiveBase(refBook, base);
  const refUrl = useMemo(() => bibleApiUrl(refSubmitted, translationForBook(refBook, base)), [refSubmitted, refBook, base]);
  const refQuery = useQuery({
    queryKey: ["bible", "ref", refSubmitted, base],
    queryFn: async () => {
      const psalmRange = refSubmitted.trim().match(/^Psalms?\s+(\d+)-(\d+)$/i);
      if (psalmRange) {
        const first = Number(psalmRange[1]);
        const last = Number(psalmRange[2]);
        if (first < 1 || last > 150 || last < first) throw new Error("Invalid Psalm range");
        const slug = bollsSlugForBase(refBase);
        const id = await resolveBollsBookId(slug, ["Psalms", "Psalm"]);
        if (!id) throw new Error("Psalms unavailable in this translation");
        const verses: BibleApiVerse[] = [];
        // Load in small batches rather than sending the whole daily portion at once.
        for (let start = first; start <= last; start += 4) {
          const chapters = Array.from({ length: Math.min(4, last - start + 1) }, (_, i) => start + i);
          const portions = await Promise.all(chapters.map(async (chapter) => {
            const text = await fetchBollsChapter(slug, id, chapter);
            return text.map((verse) => ({ book_name: "Psalms", chapter, verse: verse.verse, text: verse.text }));
          }));
          verses.push(...portions.flat());
        }
        setRefSource("bolls");
        return { reference: refSubmitted, translation_id: slug, verses } satisfies BibleApiResponse;
      }
      // bible-api keeps verse ranges but has no NKJV; Bolls has the NKJV and the LXX but serves whole chapters.
      const parsed = normalizeRefForBolls(refSubmitted);
      try {
        if (refBase === "nkjv" || (refBase === "lxx" && !refSubmitted.includes(":"))) throw new Error("Read from Bolls");
        const data = await fetchJsonCached<BibleApiResponse>(
          refUrl,
          undefined,
          {
            key: `cache:bible-api:${refUrl}`,
            ttlMs: 1000 * 60 * 60 * 48,
            keep: true,
          },
        );
        setRefSource("bible-api");
        return data;
      } catch (e) {
        // Fallback to Bolls for chapter-based reads.
        if (!parsed) throw e;

        const slug = bollsSlugForBase(refBase);
        const id = await resolveBollsBookId(slug, parsed.candidates);
        if (!id) throw e;

        const verses = await fetchBollsChapter(slug, id, parsed.chapter);
        setRefSource("bolls");
        const fallback: BibleApiResponse = {
          reference: `${parsed.candidates[0]} ${parsed.chapter}`,
          translation_id: slug,
          translation_name: slug,
          verses: verses.map((v) => ({
            book_name: parsed.candidates[0],
            chapter: parsed.chapter,
            verse: v.verse,
            text: v.text,
          })),
        };
        return fallback;
      }
    },
    enabled: Boolean(refSubmitted.trim()),
  });

  const browseVerses = browseQuery.data?.verses ?? [];
  const browseTitle = browseQuery.data?.reference ?? `${bookName} ${chapter}`;

  const isBookmarked = useMemo(() => {
    const ref = `${bookName} ${chapter}`;
    return bookmarks.some((b) => b.ref === ref && b.base === base);
  }, [bookName, chapter, bookmarks, base]);

  const ot = useMemo(() => BIBLE_BOOKS.filter((b) => b.testament === "OT"), []);
  const nt = useMemo(() => BIBLE_BOOKS.filter((b) => b.testament === "NT"), []);

  function addBookmark(ref: string) {
    setBookmarks((prev) => {
      const next: BookmarkItem[] = [
        { ref, base, createdAt: Date.now() },
        ...prev.filter((b) => !(b.ref === ref && b.base === base)),
      ];
      return next.slice(0, 120);
    });
  }

  function removeBookmark(ref: string) {
    setBookmarks((prev) => prev.filter((b) => !(b.ref === ref && b.base === base)));
  }

  const textAvailabilityNote = useMemo(() => {
    if (!book) return "";
    if (!book.deuterocanon) return "";
    return "Some OSB books are not available in all public-domain datasets; if a book/chapter fails to load, use the OCA canon link and an Orthodox Bible in print/app.";
  }, [book]);

  // Copy buttons read "Copied" for two seconds; only a failure gets a toast.
  const [copied, markCopied] = useCopied<string>();

  async function copyText(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      markCopied(key);
    } catch {
      toast.error("Couldn't copy.");
    }
  }

  function truncateVerse(text?: string) {
    const MAX = 1200;
    const t = (text || "").trim();
    return t.length > MAX ? `${t.slice(0, MAX)} … [truncated]` : t;
  }

  const sortedFilteredBookmarks = useMemo(() => {
    const q = bookmarkQuery.trim().toLowerCase();
    const filtered = q
      ? bookmarks.filter((b) => b.ref.toLowerCase().includes(q))
      : bookmarks;
    return sortBookmarks(filtered, bookmarkSort);
  }, [bookmarks, bookmarkQuery, bookmarkSort]);

  const readerClass = classes("scripture-text", css.reader, prefs.lineWidth === "wide" && css.readerWide, memorizeMode && css.readerMemorize);

  const readerStyle = useMemo(
    () => ({ fontSize: `${prefs.fontSize}px`, lineHeight: 1.75 } as React.CSSProperties),
    [prefs.fontSize],
  );

  async function copyLinkToHere() {
    try {
      const url = new URL(window.location.href);
      url.pathname = "/read";
      url.searchParams.set("read", "bible");
      await navigator.clipboard.writeText(url.toString());
      markCopied("link");
    } catch {
      toast.error("Couldn't copy link.");
    }
  }

  return (
    <div className={css.stack}>
      <Card className={css.card}>
        <div className={css.header}>
          <div>
            <h2 className={css.title}>Bible</h2>
            <p className={css.note}>
              Translations: NKJV, Septuagint (Brenton), KJV, WEB
            </p>
          </div>
        </div>

        <Separator className={css.separator} />

        <div className={css.settings}>
          {/* Scripture comes first; the translation and the look of the page wait behind one tap. */}
          <details className={css.options}>
            <summary className={css.optionsSummary}>
              Reading options
              <ChevronDown aria-hidden className={css.optionsChevron} />
            </summary>
            <div className={css.optionsBody}>
              <div className={css.baseField}>
                <span className={css.label}>Base text</span>
                <ToggleGroup
                  type="single"
                  aria-label="Bible base translation"
                  value={base}
                  onValueChange={(v) => {
                    if (v) setBase(v as BaseTranslation);
                  }}
                  className={css.actions}
                >
                  <ToggleGroupItem
                    value="orthodox"
                    className={css.option}
                  >
                    LXX + NKJV
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="nkjv"
                    className={css.option}
                  >
                    NKJV
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="lxx"
                    className={css.option}
                  >
                    LXX
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="web"
                    className={css.option}
                  >
                    WEB
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="kjv"
                    className={css.option}
                  >
                    KJV
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>

              <div>
                <div className={css.appearanceHead}>
                  <h3 className={css.appearanceTitle}>
                    Reading appearance
                  </h3>
                  <div className={css.appearanceSummary}>
                    {prefs.fontSize}px
                    <span aria-hidden className={css.dot}>·</span>
                    {prefs.lineWidth === "wide" ? "Wide" : "Comfort"}
                  </div>
                </div>

                <div className={css.appearance}>
                  <div className={css.field}>
                    <p className={css.label}>Font size</p>
                    <ReaderFontSizeSlider
                      value={prefs.fontSize}
                      onChange={(fontSize) => setPrefs((p) => ({ ...p, fontSize }))}
                    />
                  </div>

                  <div className={css.field}>
                    <p className={css.label}>Line width</p>
                    <ToggleGroup
                      type="single"
                      aria-label="Bible reading line width"
                      value={prefs.lineWidth}
                      onValueChange={(v) => {
                        if (!v) return;
                        setPrefs((p) => ({ ...p, lineWidth: v as ReadPrefs["lineWidth"] }));
                      }}
                      className={css.widthGroup}
                    >
                      <ToggleGroupItem
                        value="normal"
                        className={css.widthOption}
                      >
                        Comfort
                      </ToggleGroupItem>
                      <ToggleGroupItem
                        value="wide"
                        className={css.widthOption}
                      >
                        Wide
                      </ToggleGroupItem>
                    </ToggleGroup>
                  </div>
                </div>
              </div>
            </div>
          </details>

          <div className={css.actions}>
            <Button
              type="button"
              variant="outline"
              className={css.linkButton}
              onClick={copyLinkToHere}
            >
              {copied === "link" ? "Copied" : "Copy link"}
            </Button>

            <Button
              asChild
              variant="outline"
              className={classes("btn-wrap", css.linkButton)}
            >
              <a
                href="https://www.oca.org/questions/scripture/canon-of-scripture"
                target="_blank"
                rel="noopener noreferrer"
              ><span className="sr-only"> (opens in a new tab) </span>
                OCA: Canon of Scripture <ExternalLink className={css.trailingIcon} />
              </a>
            </Button>
          </div>

          <p className={css.muted}>
            New King James Version® copyright © 1982 by Thomas Nelson. Brenton's Septuagint (1851), the KJV, the WEB and the Douay-Rheims are in the public domain.
          </p>
        </div>
      </Card>

      <Card className={css.card}>
        <h3 className={css.subtitle}>Privacy</h3>
        <p className={css.note}>
          When this is on, bookmarks and your last place are kept on this device only.
        </p>

        <div className={css.privacy}>
          <div className={css.privacyRow}>
            <div>
              <p className={css.privacyLabel}>Remember on this device</p>
              <p className={css.muted}>Your last place is forgotten after 30 days.</p>
            </div>
            <Switch aria-label="Remember Bible reading on this device" checked={saveEnabled} onCheckedChange={setSaveEnabled} />
          </div>

          <div className={css.privacyRow}>
            <div>
              <p className={css.privacyLabel}>Memorize mode</p>
              <p className={css.muted}>Hide verse numbers to focus.</p>
            </div>
            <Switch aria-label="Bible memorize mode" checked={memorizeMode} onCheckedChange={setMemorizeMode} />
          </div>

          {saveEnabled ? (
            <div className={css.privacyClear}>
              <Button
                type="button"
                variant="outline"
                className={css.outline}
                onClick={() => {
                  const saved = snapshotStored([], [lastReadKey(), bookmarksKey()]);
                  const before = bookmarks;
                  removeStoredItem(lastReadKey());
                  removeStoredItem(bookmarksKey());
                  setBookmarks([]);
                  toastUndo("Bookmarks and your last place were cleared.", () => {
                    restoreStoredSnapshot(saved);
                    setBookmarks(before);
                  });
                }}
              >
                Clear saved data
              </Button>
            </div>
          ) : null}
        </div>
      </Card>

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className={css.tabs}>
        <TabsList className={css.tabList}>
          <TabsTrigger
            value="browse"
            className={css.tab}
          >
            Browse
          </TabsTrigger>
          <TabsTrigger
            value="reference"
            className={css.tab}
          >
            Reference
          </TabsTrigger>
          <TabsTrigger
            value="bookmarks"
            className={css.tab}
          >
            Bookmarks
          </TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className={css.tabPanel}>
          <div className={css.stack}>
            <Card className={css.card}>
              <div className={css.form}>
                <div className={css.bookChapter}>
                  <div className={css.field}>
                    <p className={css.fieldLabel}>
                      Book
                    </p>
                    <Select value={bookName} onValueChange={setBookName}>
                      <SelectTrigger aria-label="Bible book" className={css.bookTrigger}>
                        <SelectValue placeholder="Choose a book" />
                      </SelectTrigger>
                      <SelectContent className={css.bookList}>
                        <div className={css.bookGroup}>
                          Old Testament
                        </div>
                        {ot.map((b) => (
                          <SelectItem key={b.id} value={b.name}>
                            {b.name}{b.deuterocanon ? " (Orthodox)" : ""}
                          </SelectItem>
                        ))}
                        <div className={classes(css.bookGroup, css.bookGroupLater)}>
                          New Testament
                        </div>
                        {nt.map((b) => (
                          <SelectItem key={b.id} value={b.name}>
                            {b.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className={css.field}>
                    <p className={css.fieldLabel}>
                      Chapter
                    </p>
                    <div className={css.chapterPicker}>
                      <Button
                        type="button"
                        variant="outline"
                        className={css.chapterStep}
                        aria-label="Previous Bible chapter"
                        disabled={chapter === 1}
                        onClick={() => setChapter((c) => Math.max(1, c - 1))}
                      >
                        <ChevronLeft aria-hidden="true" className={css.smallIcon} />
                      </Button>
                      <Input
                        aria-label="Bible chapter number"
                        value={String(chapter)}
                        onChange={(e) => {
                          const n = Number(e.target.value);
                          if (!Number.isFinite(n)) return;
                          setChapter(Math.max(1, Math.floor(n)));
                        }}
                        inputMode="numeric"
                        className={css.chapterInput}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        className={css.chapterStep}
                        aria-label="Next Bible chapter"
                        onClick={() => setChapter((c) => c + 1)}
                      >
                        <ChevronRight aria-hidden="true" className={css.smallIcon} />
                      </Button>
                    </div>
                    <p className={css.muted}>{textAvailabilityNote}</p>
                    <p className={css.muted}>Tip: focus the reading text, then use J/K to change chapters.</p>
                  </div>
                </div>

                <div className={css.actions}>
                  {saveEnabled ? (
                    <Button
                      variant={isBookmarked ? "secondary" : "outline"}
                      className={css.toolButton}
                      onClick={() => {
                        const ref = `${bookName} ${chapter}`;
                        if (isBookmarked) removeBookmark(ref);
                        else addBookmark(ref);
                      }}
                    >
                      {isBookmarked ? "Bookmarked" : "Bookmark"}
                    </Button>
                  ) : (
                    <div className={css.bookmarkOff}>
                      Bookmark off
                    </div>
                  )}

                  <Button
                    type="button"
                    variant="outline"

                    className={css.toolButton}
                    onClick={() => {
                      const text = [
                        browseTitle,
                        "",
                        ...browseVerses.map((v) =>
                          memorizeMode
                            ? (v.text?.trim() ?? "")
                            : `${v.chapter}:${v.verse} ${v.text?.trim() ?? ""}`,
                        ),
                      ].join("\n");
                      void copyText(text, "browse");
                    }}
                    disabled={!browseVerses.length}
                  >
                    {copied === "browse" ? "Copied" : "Copy"}
                  </Button>

                  {browseSource === "bible-api" ? (
                    <Button asChild variant="outline" className={css.toolButton}>
                      <a href={browseUrl} target="_blank" rel="noopener noreferrer"><span className="sr-only"> (opens in a new tab) </span>
                        Open JSON <ExternalLink className={css.trailingIcon} />
                      </a>
                    </Button>
                  ) : null}
                </div>
              </div>
            </Card>

            <Card className={css.card}>
              <div className={css.header}>
                <div>
                  <div className={css.titleRow}>
                    <h3 className={css.subtitle}>{browseTitle}</h3>
                    {book?.deuterocanon ? (
                      <span className={css.badge}>Orthodox book</span>
                    ) : null}
                  </div>
                  <p className={css.note}>
                    Translation: “{browseQuery.data?.translation_id || translation}”
                  </p>
                </div>
              </div>

              <Separator className={css.separator} />

              {browseQuery.isError ? (
                <div className={css.failure}>
                  <p role="alert" className={css.error}>
                    Couldn't load {bookName} {chapter}. Chapters you have already opened still read offline.
                  </p>
                  <Button variant="outline" disabled={browseQuery.isFetching} onClick={() => void browseQuery.refetch()}>{browseQuery.isFetching ? "Reloading…" : "Reload chapter"}</Button>
                  <p className={css.muted}>
                    Some books of the Orthodox canon are missing from the public texts this reader uses. The OCA explains the canon:
                  </p>
                  <Button asChild variant="outline" className={css.outline}>
                    <a
                      href="https://www.oca.org/questions/scripture/canon-of-scripture"
                      target="_blank"
                      rel="noopener noreferrer"
                    ><span className="sr-only"> (opens in a new tab) </span>
                      OCA canon explanation <ExternalLink className={css.trailingIcon} />
                    </a>
                  </Button>
                </div>
              ) : browseQuery.isLoading ? (
                <div role="status">
                  <p className={css.muted}>Loading {bookName} {chapter}…</p>
                  <TextSkeleton lines={8} />
                </div>
              ) : browseVerses.length ? (
                <div data-bible-reader tabIndex={0} aria-label={`${browseTitle} reading text; J for previous chapter, K for next chapter`} className={classes(readerClass, css.readerFocusable)} style={readerStyle}>
                  {browseVerses.map((v, idx) => (
                    <div key={idx} className={css.verse}>
                      {memorizeMode ? (
                        <span className={css.verseText}>{truncateVerse(v.text)}</span>
                      ) : (
                        <>
                          <span className={css.verseNumber}>
                            {v.chapter}:{v.verse}
                          </span>
                          <span className={css.verseText}>{truncateVerse(v.text)}</span>
                          <VerseFathers book={bookName} chapter={v.chapter} verse={v.verse} />
                        </>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className={css.muted}>
                  This translation has no text for {bookName} {chapter}. Choose another translation above, or another chapter.
                </p>
              )}

              {memorizeMode ? (
                <div className={css.hiddenNote}>
                  Verse numbers hidden
                </div>
              ) : null}
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="reference" className={css.tabPanel}>
          <div className={css.stack}>
            <Card className={css.card}>
              <div className={css.form}>
                <div className={css.field}>
                  <p className={css.fieldLabel}>
                    Reference
                  </p>
                  <Input
                    aria-label="Scripture reference"
                    value={refInput}
                    onChange={(e) => setRefInput(e.target.value)}
                    placeholder="Try: John 1:1-5, Psalm 50, Tobit 1"
                    className={css.refInput}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") setRefSubmitted(refInput);
                    }}
                  />
                  <p className={css.muted}>
                    The default, LXX + NKJV, reads the Old Testament in the Septuagint (Brenton) and the New Testament in the NKJV, the pattern of the Orthodox Study Bible. Some Orthodox books may not be in every public text.
                  </p>
                </div>
                <Button className={css.read} onClick={() => setRefSubmitted(refInput)}>
                  Read
                </Button>
              </div>
            </Card>

            <Card className={css.card}>
              <div className={classes(css.header, css.headerWrap)}>
                <div>
                  <div className={css.titleRow}>
                    <h3 className={css.subtitle}>
                      {refQuery.isLoading ? `Looking up ${refSubmitted}…` : refQuery.data?.reference || refSubmitted}
                    </h3>
                  </div>
                  <p className={css.note}>
                    Text source translation: “{refQuery.data?.translation_id || base}”
                  </p>
                </div>

                <div className={css.actions}>
                  <Button
                    type="button"
                    variant="outline"
                    className={css.outline}
                    onClick={() => {
                      const title = refQuery.data?.reference || refSubmitted;
                      const verses = refQuery.data?.verses ?? [];
                      const text = [
                        title,
                        "",
                        ...verses.map((v) =>
                          memorizeMode
                            ? (v.text?.trim() ?? "")
                            : `${v.chapter}:${v.verse} ${v.text?.trim() ?? ""}`,
                        ),
                      ].join("\n");
                      void copyText(text, "ref");
                    }}
                    disabled={!(refQuery.data?.verses?.length ?? 0)}
                  >
                    {copied === "ref" ? "Copied" : "Copy"}
                  </Button>
                  {refSource === "bible-api" ? (
                    <Button asChild variant="outline" className={css.outline}>
                      <a href={refUrl} target="_blank" rel="noopener noreferrer"><span className="sr-only"> (opens in a new tab) </span>
                        Open JSON <ExternalLink className={css.trailingIcon} />
                      </a>
                    </Button>
                  ) : null}
                </div>
              </div>

              <Separator className={css.separator} />

              {refQuery.isError ? (
                <div className={css.refFailure}>
                  <p role="alert" className={css.error}>
                    Couldn't load that passage. Check your signal, or choose another translation.
                  </p>
                  <Button variant="outline" className={css.retry} disabled={refQuery.isFetching} onClick={() => void refQuery.refetch()}>{refQuery.isFetching ? "Reloading…" : "Reload passage"}</Button>
                </div>
              ) : refQuery.isLoading ? (
                <div role="status">
                  <p className={css.muted}>Loading {refSubmitted}…</p>
                  <TextSkeleton lines={4} />
                </div>
              ) : (refQuery.data?.verses?.length ?? 0) ? (
                <div className={readerClass} style={readerStyle}>
                  {(refQuery.data?.verses ?? []).map((v, idx) => (
                    <div key={idx} className={css.verse}>
                      {memorizeMode ? (
                        <span className={css.verseText}>{truncateVerse(v.text)}</span>
                      ) : (
                        <>
                          <span className={css.verseNumber}>
                            {v.chapter}:{v.verse}
                          </span>
                          <span className={css.verseText}>{truncateVerse(v.text)}</span>
                          <VerseFathers book={refBook?.name ?? v.book_name} chapter={v.chapter} verse={v.verse} />
                        </>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className={css.muted}>
                  {refSubmitted.trim()
                    ? `Nothing came back for “${refSubmitted.trim()}”. Check the book name and numbers, as in John 1:1-5, or choose another translation.`
                    : "Type a reference above, such as John 1:1-5, and press Enter."}
                </p>
              )}

              {memorizeMode ? (
                <div className={css.hiddenNote}>
                  Verse numbers hidden
                </div>
              ) : null}
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="bookmarks" className={css.tabPanel}>
          <BibleBookmarksPanel
            bookmarks={sortedFilteredBookmarks}
            saveEnabled={saveEnabled}
            query={bookmarkQuery}
            onQueryChange={setBookmarkQuery}
            sort={bookmarkSort}
            onSortChange={setBookmarkSort}
            onOpen={(b) => {
              const parsed = splitBookChapter(b.ref);
              if (parsed) {
                setBookName(parsed.bookName);
                setChapter(parsed.chapter);
              }
              setRefInput(b.ref);
              setRefSubmitted(b.ref);
              setBase(b.base);
              setTab("browse");
            }}
            onRemove={(b) => {
              const index = bookmarks.findIndex((x) => x.ref === b.ref && x.base === b.base);
              setBookmarks((prev) => prev.filter((x) => !(x.ref === b.ref && x.base === b.base)));
              toastUndo(`The bookmark for ${b.ref} was removed.`, () =>
                setBookmarks((prev) => (prev.some((x) => x.ref === b.ref && x.base === b.base) ? prev : insertAt(prev, index, b))),
              );
            }}
          />
        </TabsContent>
      </Tabs>

      <Card className={css.card}>
        <h3 className={css.subtitle}>Orthodox note</h3>
        <p className={css.orthodoxNote}>
          The Orthodox Study Bible reads the Old Testament from the Septuagint and the New Testament in the NKJV.
          This reader follows its book list, using public texts.
        </p>
        <div className={css.orthodoxAction}>
          <Button asChild className="btn-wrap">
            <a
              href="https://www.oca.org/questions/scripture/canon-of-scripture"
              target="_blank"
              rel="noopener noreferrer"
            ><span className="sr-only"> (opens in a new tab) </span>
              Open OCA canon explanation <ExternalLink className={css.trailingIcon} />
            </a>
          </Button>
        </div>
      </Card>
    </div>
  );
}
