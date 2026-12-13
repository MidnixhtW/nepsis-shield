import css from "./SeasonRibbon.module.css";
/**
 * The ribbon marker from a service book, shown before the season's name on Today and in the menu. It is the only
 * place the season's colour appears.
 */
export function SeasonRibbon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 8 20" aria-hidden className={className ?? css.ribbon}>
      <path d="M0 0h8v20l-4-3.5L0 20z" fill="currentColor" />
    </svg>
  );
}
