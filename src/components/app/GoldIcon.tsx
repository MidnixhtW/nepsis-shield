// The gold ornament icons painted for the app (public/art/icons, 256px WebP with a clear background). They stand
// beside a word that already names the place, so they are hidden from screen readers. They
// show objects only: every holy image in the app is a real historic icon, never one of these.
export type GoldIconName =
  | "bell"
  | "bells"
  | "calendar"
  | "candle"
  | "censer"
  | "chalice"
  | "church"
  | "clock"
  | "cross"
  | "gospel"
  | "lamp"
  | "moon"
  | "open-book"
  | "person"
  | "rope"
  | "search"
  | "star"
  | "sun";

export function goldIconUrl(name: GoldIconName) {
  return `/art/icons/${name}.webp`;
}

export function GoldIcon({ name, className }: { name: GoldIconName; className?: string }) {
  return (
    <img
      src={goldIconUrl(name)}
      alt=""
      width={256}
      height={256}
      decoding="async"
      draggable={false}
      className={className}
    />
  );
}
