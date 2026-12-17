import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { BookmarkItem, BookmarkSort } from "@/lib/bible/reader";
import css from "./BibleBookmarksPanel.module.css";

// The Bible reader's Bookmarks tab: search, sort, open and remove saved chapters.
export function BibleBookmarksPanel({
  bookmarks,
  saveEnabled,
  query,
  onQueryChange,
  sort,
  onSortChange,
  onOpen,
  onRemove,
}: {
  bookmarks: BookmarkItem[];
  saveEnabled: boolean;
  query: string;
  onQueryChange: (query: string) => void;
  sort: BookmarkSort;
  onSortChange: (sort: BookmarkSort) => void;
  onOpen: (bookmark: BookmarkItem) => void;
  onRemove: (bookmark: BookmarkItem) => void;
}) {
  return (
    <Card className={css.panel}>
      <h3 className={css.title}>Bookmarks</h3>
      <p className={css.note}>
        {saveEnabled ? "Saved on this device." : "Saving is off, so these last until you close the app."}
      </p>

      <div className={css.controls}>
        <div className={css.field}>
          <p className={css.fieldLabel}>Search</p>
          <Input
            aria-label="Search Bible bookmarks"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="John, Psalm, Tobit"
            className={css.search}
          />
        </div>

        <div className={css.field}>
          <p className={css.fieldLabel}>Sort</p>
          <ToggleGroup
            type="single"
            aria-label="Bible bookmark sort order"
            value={sort}
            onValueChange={(v) => v && onSortChange(v as BookmarkSort)}
            className={css.sortGroup}
          >
            <ToggleGroupItem
              value="recent"
              className={css.sortItem}
            >
              Recent
            </ToggleGroupItem>
            <ToggleGroupItem
              value="alpha"
              className={css.sortItem}
            >
              A to Z
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      {bookmarks.length ? (
        <ul className={css.list}>
          {bookmarks.map((b) => (
            <li
              key={`${b.base}:${b.ref}:${b.createdAt}`}
              className={css.row}
            >
              <div>
                <p className={css.rowRef}>{b.ref}</p>
                <p className={css.rowMeta}>
                  {b.base.toUpperCase()}, saved {new Date(b.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className={css.rowActions}>
                <Button variant="outline" aria-label={`Open bookmark ${b.ref}`} onClick={() => onOpen(b)}>
                  Open
                </Button>
                <Button
                  variant="ghost"
                  aria-label={`Remove bookmark ${b.ref}`}
                  className={css.remove}
                  onClick={() => onRemove(b)}
                >
                  Remove
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className={css.empty}>
          {query.trim() ? `No bookmarks match “${query.trim()}”. Try a book name, such as John.` : "Chapters you bookmark from Browse show here."}
        </p>
      )}
    </Card>
  );
}
