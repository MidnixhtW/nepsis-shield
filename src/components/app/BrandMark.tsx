import { classes } from "@/lib/classes";
import { SHIELDS } from "@/components/app/drawings";
import css from "./BrandMark.module.css";

/**
 * The Nepsis Shield mark: the round shield of the soldier-saints, the three-bar, eight-pointed cross with its footrest raised on Christ's right (drawn with ElevenLabs and traced), IC XC NI KA. The paths are in
 * drawings.ts.
 * "full" shows the inscription (64px and up), "simple" drops it (24-63px), "seal" is the solid disc (under 24px).
 * Colour comes from currentColor. Never render it red on a light ground (protected Red Cross emblem).
 */
export function BrandMark({
  detail = "full",
  className,
  title,
}: {
  detail?: "full" | "simple" | "seal";
  className?: string;
  title?: string;
}) {
  const labelled = Boolean(title);
  return (
    <svg
      viewBox="0 0 1024 1024"
      className={classes(css.mark, className)}
      role={labelled ? "img" : undefined}
      aria-hidden={labelled ? undefined : true}
      xmlns="http://www.w3.org/2000/svg"
    >
      {title ? <title>{title}</title> : null}
      <path d={SHIELDS[detail]} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

/** The seal at icon size, for slots that take an icon component (the Today tab). */
export function BrandSeal({ className }: { className?: string }) {
  return <BrandMark detail="seal" className={className} />;
}
