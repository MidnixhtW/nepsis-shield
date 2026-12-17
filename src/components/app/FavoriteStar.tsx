import { Star } from "@/components/icons";
import { favoriteFor, restoreFavorite, toggleFavorite, useFavorites } from "@/lib/favorites";
import { toastUndo } from "@/lib/undoToast";
import { classes } from "@/lib/classes";
import css from "./FavoriteStar.module.css";

// A star that adds a place to Favorites (shown on Me and Today). `to` is the in-app link.
export function FavoriteStar({ to, label, className }: { to: string; label?: string; className?: string }) {
  const favorites = useFavorites();
  const active = favorites.some((favorite) => favorite.to === to);
  const item = favoriteFor(to);
  const name = label ?? item.label;

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `Remove ${name} from favorites` : `Add ${name} to favorites`}
      title={active ? "In your favorites" : "Add to favorites"}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        const index = favorites.findIndex((favorite) => favorite.to === to);
        toggleFavorite({ ...item, label: name });
        if (index >= 0) toastUndo(`${name} was removed from Favorites.`, () => restoreFavorite(favorites[index], index));
      }}
      className={classes(css.star, className)}
    >
      <Star aria-hidden className={css.icon} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
