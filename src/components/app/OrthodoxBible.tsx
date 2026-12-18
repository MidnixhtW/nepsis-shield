import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { VerseFathers } from "@/components/app/VerseFathers";
import { Bookmark, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, More, Search } from "@/components/icons";
import { BIBLE_BOOKS, getBookByName, lastChapter } from "@/lib/bible/books";
import {
  apiNameForBook,
  effectiveBase,
  translationForBook,
  type BaseTranslation,
  type TextTranslation,
} from "@/lib/bible/osb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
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

const TRANSLATION_NAMES: Record<string, string> = {
  web: "World English Bible",
  kjv: "King James Version",
  nkjv: "New King James Version",
  lxx: "Brenton Septuagint",
  "en-engbrent": "Brenton Septuagint",
  dra: "Douay-Rheims",
};

function translationName(id: string) {
  return TRANSLATION_NAMES[id.toLowerCase()] ?? id.toUpperCase();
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
  // A large book size by default, as a printed Bible reads; the reader can still choose 14 to 22.
  const [prefs, setPrefs] = useState<ReadPrefs>({ fontSize: 19, lineWidth: "normal" });

  // The reader's top bar: the chapter pill opens the book and chapter picker, the round More button the rest.
  const [pickerOpen, setPickerOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const pillRef = useRef<HTMLButtonElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const refInputRef = useRef<HTMLInputElement>(null);
  const focusRefInput = useRef(false);
  const barRef = useRef<HTMLDivElement>(null);

  // Bookmarks UX
  const [bookmarkQuery, setBookmarkQuery] = useState("");
  const [bookmarkSort, setBookmarkSort] = useState<BookmarkSort>("recent");

  // Track which upstream source was used for the currently displayed passage.
  const [, setBrowseSource] = useState<FallbackSource>("bible-api");
  const [, setRefSource] = useState<FallbackSource>("bible-api");

  const book = useMemo(() => getBookByName(bookName), [bookName]);
  // The last chapter the steppers reach; a book missing from the list keeps them open.
  const finalChapter = book?.chapters ?? Number.POSITIVE_INFINITY;
  // Read at render: a failed load re-renders, and that is when the error line needs it.
  const offline = typeof navigator !== "undefined" && !navigator.onLine;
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
        // No further than the book's last chapter.
        setChapter((c) => Math.min(lastChapter(bookName) ?? c + 1, c + 1));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tab, bookName]);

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
    // Always try once, even with no signal: a chapter read before comes from the device's own cache, and one that
    // was not fails at once with the offline line instead of waiting in a paused skeleton.
    networkMode: "offlineFirst",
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
    networkMode: "offlineFirst",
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

  const chapterLabel = `${bookName} ${chapter}`;

  // The bar sticks just under the app's own top bar. That bar keeps one height per screen size, but it stops
  // sticking on short landscape screens, so its bottom edge is measured rather than guessed.
  useLayoutEffect(() => {
    function place() {
      const bar = barRef.current;
      if (!bar) return;
      let top = 0;
      let el = document.elementFromPoint(window.innerWidth / 2, 1);
      while (el && el !== document.body) {
        const pos = getComputedStyle(el).position;
        if ((pos === "sticky" || pos === "fixed") && el !== bar && !bar.contains(el)) {
          top = Math.max(0, Math.round(el.getBoundingClientRect().bottom));
          break;
        }
        el = el.parentElement;
      }
      bar.style.setProperty("--bible-bar-top", `${top}px`);
    }
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, []);

  useEffect(() => {
    if (tab === "reference" && focusRefInput.current) {
      focusRefInput.current = false;
      refInputRef.current?.focus();
    }
  }, [tab]);

  function togglePicker() {
    setMoreOpen(false);
    setPickerOpen((open) => !open);
  }

  function toggleMore() {
    setPickerOpen(false);
    setMoreOpen((open) => !open);
  }

  function toggleSearch() {
    setPickerOpen(false);
    setMoreOpen(false);
    if (tab === "reference") {
      setTab("browse");
    } else {
      focusRefInput.current = true;
      setTab("reference");
    }
  }

  // Escape closes an open panel and puts focus back on the button that opened it.
  function closeOnEscape(e: React.KeyboardEvent, close: () => void, trigger: React.RefObject<HTMLButtonElement | null>) {
    if (e.key !== "Escape") return;
    e.stopPropagation();
    close();
    trigger.current?.focus();
  }

  function openChapter(nextBook: string, nextChapter: number) {
    setBookName(nextBook);
    // Between the first chapter and the book's last; a typed number past the end opens the last chapter.
    setChapter(Math.min(lastChapter(nextBook) ?? Infinity, Math.max(1, nextChapter)));
    setTab("browse");
  }

  function copyChapter() {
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
  }

  function renderVerses(verses: BibleApiVerse[], withChapter: boolean, fathersBook: (v: BibleApiVerse) => string) {
    return verses.map((v, idx) => (
      <div key={idx} className={css.verse}>
        {memorizeMode ? null : (
          <span className={css.verseNumber}>
            {withChapter ? `${v.chapter}:${v.verse}` : v.verse}
          </span>
        )}
        <span className={css.verseText}>{truncateVerse(v.text)}</span>
        {memorizeMode ? null : <VerseFathers book={fathersBook(v)} chapter={v.chapter} verse={v.verse} />}
      </div>
    ));
  }

  return (
    <div className={css.stack}>
      <div ref={barRef} className={css.barWrap}>
        <div role="group" aria-label="Bible reader" className={css.bar}>
          <button
            ref={pillRef}
            type="button"
            className={css.pill}
            aria-expanded={pickerOpen}
            aria-controls="bible-picker"
            onClick={togglePicker}
          >
            <span className={css.pillText}>
              <span className="sr-only">Choose book and chapter. Now at </span>
              {chapterLabel}
            </span>
            <ChevronDown aria-hidden className={classes(css.pillChevron, pickerOpen && css.pillChevronOpen)} />
          </button>

          <button
            type="button"
            className={css.round}
            aria-pressed={saveEnabled ? isBookmarked : undefined}
            aria-label={saveEnabled ? `Bookmark ${chapterLabel}` : "Bookmarks are off on this device"}
            disabled={!saveEnabled}
            onClick={() => {
              if (isBookmarked) removeBookmark(chapterLabel);
              else addBookmark(chapterLabel);
            }}
          >
            <Bookmark aria-hidden fill={isBookmarked ? "currentColor" : "none"} className={css.roundIcon} />
          </button>

          <button
            type="button"
            className={css.round}
            aria-pressed={tab === "reference"}
            aria-label="Look up a passage"
            onClick={toggleSearch}
          >
            <Search aria-hidden className={css.roundIcon} />
          </button>

          <button
            ref={moreRef}
            type="button"
            className={css.round}
            aria-expanded={moreOpen}
            aria-controls="bible-more"
            aria-label="More reading options"
            onClick={toggleMore}
          >
            <More aria-hidden className={css.roundIcon} />
          </button>
        </div>

        {pickerOpen ? (
          // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- Escape from any control in the panel closes it and returns focus.
          <div id="bible-picker" className={css.panel} onKeyDown={(e) => closeOnEscape(e, () => setPickerOpen(false), pillRef)}>
            <div className={css.bookChapter}>
              <div className={css.field}>
                <p className={css.fieldLabel}>Book</p>
                <Select value={bookName} onValueChange={(name) => openChapter(name, 1)}>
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
                <p className={css.fieldLabel}>Chapter</p>
                <div className={css.chapterPicker}>
                  <Button
                    type="button"
                    variant="outline"
                    className={css.chapterStep}
                    aria-label="Previous Bible chapter"
                    disabled={chapter === 1}
                    onClick={() => openChapter(bookName, chapter - 1)}
                  >
                    <ChevronLeft aria-hidden="true" className={css.smallIcon} />
                  </Button>
                  <Input
                    aria-label="Bible chapter number"
                    value={String(chapter)}
                    onChange={(e) => {
                      const n = Number(e.target.value);
                      if (!Number.isFinite(n)) return;
                      openChapter(bookName, Math.floor(n));
                    }}
                    inputMode="numeric"
                    className={css.chapterInput}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className={css.chapterStep}
                    aria-label="Next Bible chapter"
                    disabled={chapter >= finalChapter}
                    onClick={() => openChapter(bookName, chapter + 1)}
                  >
                    <ChevronRight aria-hidden="true" className={css.smallIcon} />
                  </Button>
                </div>
              </div>
            </div>
            {textAvailabilityNote ? <p className={css.muted}>{textAvailabilityNote}</p> : null}
            <p className={css.keyTip}>Tip: focus the reading text, then use J and K to change chapters.</p>
            <Button type="button" variant="outline" className={css.done} onClick={() => { setPickerOpen(false); pillRef.current?.focus(); }}>
              Done
            </Button>
          </div>
        ) : null}

        {moreOpen ? (
          // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- Escape from any control in the panel closes it and returns focus.
          <div id="bible-more" className={css.panel} onKeyDown={(e) => closeOnEscape(e, () => setMoreOpen(false), moreRef)}>
            <div className={css.field}>
              <p className={css.label}>Base text</p>
              <ToggleGroup
                type="single"
                aria-label="Bible base translation"
                value={base}
                onValueChange={(v) => {
                  if (v) setBase(v as BaseTranslation);
                }}
                className={classes(css.actions, css.baseGroup)}
              >
                <ToggleGroupItem value="orthodox" className={css.option}>LXX + NKJV</ToggleGroupItem>
                <ToggleGroupItem value="nkjv" className={css.option}>NKJV</ToggleGroupItem>
                <ToggleGroupItem value="lxx" className={css.option}>LXX</ToggleGroupItem>
                <ToggleGroupItem value="web" className={css.option}>WEB</ToggleGroupItem>
                <ToggleGroupItem value="kjv" className={css.option}>KJV</ToggleGroupItem>
              </ToggleGroup>
            </div>

            <div className={css.appearance}>
              <div className={css.field}>
                <p className={css.label}>Text size <span className={css.appearanceSummary}>{prefs.fontSize}px</span></p>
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
                  <ToggleGroupItem value="normal" className={css.widthOption}>Comfort</ToggleGroupItem>
                  <ToggleGroupItem value="wide" className={css.widthOption}>Wide</ToggleGroupItem>
                </ToggleGroup>
              </div>
            </div>

            <div className={css.privacyRow}>
              <p className={css.privacyLabel}>Hide verse numbers</p>
              <Switch aria-label="Hide verse numbers" checked={memorizeMode} onCheckedChange={setMemorizeMode} />
            </div>

            <div className={css.actions}>
              <Button type="button" variant="outline" className={css.toolButton} onClick={copyChapter} disabled={!browseVerses.length}>
                {copied === "browse" ? "Copied" : "Copy chapter"}
              </Button>
              <Button type="button" variant="outline" className={css.toolButton} onClick={copyLinkToHere}>
                {copied === "link" ? "Copied" : "Copy link"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className={css.toolButton}
                aria-pressed={tab === "bookmarks"}
                onClick={() => {
                  setMoreOpen(false);
                  setTab(tab === "bookmarks" ? "browse" : "bookmarks");
                }}
              >
                Bookmarks
              </Button>
            </div>
          </div>
        ) : null}
      </div>

      {tab === "browse" ? (
        <section aria-labelledby="bible-chapter-title" className={css.page}>
          <div className={css.pageHead}>
            <h2 id="bible-chapter-title" className={css.chapterTitle}>{browseTitle}</h2>
            <p className={css.note}>
              {translationName(browseQuery.data?.translation_id || translation)}
              {book?.deuterocanon ? <><span aria-hidden className={css.dot}>·</span>Orthodox book</> : null}
            </p>
          </div>

          {browseQuery.isError ? (
            <div className={css.failure}>
              {/* Name the likely cause. The canon note shows only for the Orthodox books a public text may lack, and
                  only with a signal, since offline the cause is plain. */}
              <p role="alert" className={css.error}>
                {offline
                  ? `You're offline, and ${bookName} ${chapter} isn't saved on this device yet. Chapters you have already opened still read offline.`
                  : `Couldn't load ${bookName} ${chapter}. Check your signal and try again. Chapters you have already opened still read offline.`}
              </p>
              <Button variant="outline" disabled={browseQuery.isFetching} onClick={() => void browseQuery.refetch()}>{browseQuery.isFetching ? "Reloading…" : "Reload chapter"}</Button>
              {book?.deuterocanon && !offline ? (
                <>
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
                </>
              ) : null}
            </div>
          ) : browseQuery.isLoading ? (
            <div role="status">
              <p className={css.muted}>Loading {bookName} {chapter}…</p>
              <TextSkeleton lines={8} />
            </div>
          ) : browseVerses.length ? (
            <div data-bible-reader tabIndex={0} role="region" aria-label={`${browseTitle} reading text; J for previous chapter, K for next chapter`} className={classes(readerClass, css.readerFocusable)} style={readerStyle}>
              {renderVerses(browseVerses, false, () => bookName)}
            </div>
          ) : (
            <p className={css.muted}>
              This translation has no text for {bookName} {chapter}. Choose another translation under More reading options, or another chapter.
            </p>
          )}

          {memorizeMode ? (
            <div className={css.hiddenNote}>
              Verse numbers hidden
            </div>
          ) : null}

          {/* Each button says which way it goes; none shows before the first chapter or after the last. */}
          <nav aria-label="Chapters" className={css.chapterNav}>
            {chapter > 1 ? (
              <Button type="button" variant="outline" className={css.toolButton} aria-label={`Previous chapter, ${chapter - 1}`} onClick={() => openChapter(bookName, chapter - 1)}>
                <ChevronLeft aria-hidden="true" className={css.smallIcon} /> Chapter {chapter - 1}
              </Button>
            ) : null}
            {chapter < finalChapter ? (
              <Button type="button" variant="outline" className={classes(css.toolButton, css.nextChapter)} aria-label={`Next chapter, ${chapter + 1}`} onClick={() => openChapter(bookName, chapter + 1)}>
                Chapter {chapter + 1} <ChevronRight aria-hidden="true" className={css.smallIcon} />
              </Button>
            ) : null}
          </nav>
        </section>
      ) : null}

      {tab === "reference" ? (
        <section aria-labelledby="bible-ref-title" className={css.page}>
          <div className={css.refForm}>
            <label htmlFor="bible-ref-input" className={css.fieldLabel}>Look up a passage</label>
            <div className={css.refRow}>
              <Input
                id="bible-ref-input"
                ref={refInputRef}
                value={refInput}
                onChange={(e) => setRefInput(e.target.value)}
                placeholder="Try: John 1:1-5, Psalm 50, Tobit 1"
                className={css.refInput}
                enterKeyHint="search"
                onKeyDown={(e) => {
                  if (e.key === "Enter") setRefSubmitted(refInput);
                }}
              />
              <Button className={css.read} onClick={() => setRefSubmitted(refInput)}>
                Read
              </Button>
            </div>
            <p className={css.muted}>
              The default, LXX + NKJV, reads the Old Testament in the Septuagint (Brenton) and the New Testament in the NKJV, the pattern of the Orthodox Study Bible. Some Orthodox books may not be in every public text.
            </p>
          </div>

          <div className={classes(css.pageHead, css.headerWrap)}>
            <div>
              <h2 id="bible-ref-title" className={css.chapterTitle}>
                {refQuery.isLoading ? `Looking up ${refSubmitted}…` : refQuery.data?.reference || refSubmitted}
              </h2>
              <p className={css.note}>
                {translationName(refQuery.data?.translation_id || base)}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              className={css.toolButton}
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
          </div>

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
              {renderVerses(refQuery.data?.verses ?? [], true, (v) => refBook?.name ?? v.book_name)}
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

          <Button type="button" variant="ghost" className={css.backLink} onClick={() => setTab("browse")}>
            <ChevronLeft aria-hidden="true" className={css.smallIcon} /> Back to {chapterLabel}
          </Button>
        </section>
      ) : null}

      {tab === "bookmarks" ? (
        <section aria-label="Bookmarks" className={css.page}>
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
          <Button type="button" variant="ghost" className={css.backLink} onClick={() => setTab("browse")}>
            <ChevronLeft aria-hidden="true" className={css.smallIcon} /> Back to {chapterLabel}
          </Button>
        </section>
      ) : null}

      {/* What the reader keeps, and where the text comes from: below the reading, out of its way. */}
      <section aria-labelledby="bible-about-title" className={css.about}>
        <h2 id="bible-about-title" className={css.subtitle}>On this device</h2>
        <div className={css.privacy}>
          <div className={css.privacyRow}>
            <div>
              <p className={css.privacyLabel}>Remember on this device</p>
              <p className={css.muted}>Bookmarks and your last place stay on this device only. Your last place is forgotten after 30 days.</p>
            </div>
            <Switch aria-label="Remember Bible reading on this device" checked={saveEnabled} onCheckedChange={setSaveEnabled} />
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

        <h2 className={classes(css.subtitle, css.aboutLater)}>About the text</h2>
        <p className={css.orthodoxNote}>
          The Orthodox Study Bible reads the Old Testament from the Septuagint and the New Testament in the NKJV.
          This reader follows its book list, using public texts.
        </p>
        <a
          className={css.textLink}
          href="https://www.oca.org/questions/scripture/canon-of-scripture"
          target="_blank"
          rel="noopener noreferrer"
        >
          OCA: Canon of Scripture<span className="sr-only"> (opens in a new tab)</span> <ExternalLink aria-hidden className={css.trailingIcon} />
        </a>
        <p className={css.muted}>
          New King James Version® copyright © 1982 by Thomas Nelson. Brenton's Septuagint (1851), the KJV, the WEB and the Douay-Rheims are in the public domain.
        </p>
      </section>
    </div>
  );
}
