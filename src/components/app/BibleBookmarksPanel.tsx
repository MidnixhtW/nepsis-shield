import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { BookmarkItem, BookmarkSort } from "@/lib/bible/reader";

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
    <Card className="py-5">
      <h3 className="text-base font-semibold tracking-tight">Bookmarks</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        {saveEnabled ? "Saved on this device." : "Saving is off, so these last until you close the app."}
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 sm:items-end">
        <div className="grid gap-2">
          <p className="text-sm font-medium text-foreground">Search</p>
          <Input
            aria-label="Search Bible bookmarks"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="John, Psalm, Tobit"
            className="h-11"
          />
        </div>

        <div className="grid gap-2">
          <p className="text-sm font-medium text-foreground">Sort</p>
          <ToggleGroup
            type="single"
            aria-label="Bible bookmark sort order"
            value={sort}
            onValueChange={(v) => v && onSortChange(v as BookmarkSort)}
            className="justify-start gap-2"
          >
            <ToggleGroupItem
              value="recent"
              className="h-11 rounded-lg border border-border/60 px-3 text-xs font-semibold data-[state=on]:border-foreground data-[state=on]:bg-hover"
            >
              Recent
            </ToggleGroupItem>
            <ToggleGroupItem
              value="alpha"
              className="h-11 rounded-lg border border-border/60 px-3 text-xs font-semibold data-[state=on]:border-foreground data-[state=on]:bg-hover"
            >
              A to Z
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      {bookmarks.length ? (
        <ul className="mt-5 divide-y divide-border">
          {bookmarks.map((b) => (
            <li
              key={`${b.base}:${b.ref}:${b.createdAt}`}
              className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
            >
              <div>
                <p className="text-sm font-semibold">{b.ref}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {b.base.toUpperCase()}, saved {new Date(b.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" aria-label={`Open bookmark ${b.ref}`} onClick={() => onOpen(b)}>
                  Open
                </Button>
                <Button
                  variant="ghost"
                  aria-label={`Remove bookmark ${b.ref}`}
                  className="text-muted-foreground hover:text-foreground"
                  onClick={() => onRemove(b)}
                >
                  Remove
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 text-sm text-muted-foreground">No bookmarks yet. Bookmark a chapter from Browse.</p>
      )}
    </Card>
  );
}
