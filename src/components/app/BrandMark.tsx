import { cn } from "@/lib/utils";

/**
 * The Nepsis Shield mark: the round shield of the soldier-saints, a Greek cross, IC XC NI KA.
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
  if (detail === "seal") {
    return (
      <svg viewBox="0 0 32 32" className={cn("shrink-0", className)} role={labelled ? "img" : undefined} aria-hidden={labelled ? undefined : true} xmlns="http://www.w3.org/2000/svg">
        {title ? <title>{title}</title> : null}
        <path
          fillRule="evenodd"
          fill="currentColor"
          d="M16 .5a15.5 15.5 0 1 1 0 31a15.5 15.5 0 1 1 0-31ZM14 5.5V14H5.5v4H14v8.5h4V18h8.5v-4H18V5.5Z"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} role={labelled ? "img" : undefined} aria-hidden={labelled ? undefined : true} xmlns="http://www.w3.org/2000/svg">
      {title ? <title>{title}</title> : null}
      <circle cx="24" cy="24" r="22.4" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="24" cy="24" r="20.3" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <path fill="currentColor" d="M21.6 7.5h4.8v14.1h14.1v4.8H26.4v14.1h-4.8V26.4H7.5v-4.8h14.1z" />
      {detail === "full" ? (
        <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeMiterlimit="2">
          <path d="M10.4 12.5v6M17.1 13.2a2.4 3 0 1 0 0 4.6" />
          <path d="M29.3 12.5l3.8 6M33.1 12.5l-3.8 6M39.6 13.2a2.4 3 0 1 0 0 4.6" />
          <path d="M10 35.5v-6l4 6v-6M16.6 29.5v6" />
          <path d="M29.3 29.5v6M33.1 29.5l-3.8 3.7M30.6 31.9l2.4 3.6M35.4 35.5l1.8-6 1.8 6M36 33.5h2.4" />
          <path d="M10.4 10.7h6.7M30 10.7h8" strokeWidth="1" />
        </g>
      ) : null}
    </svg>
  );
}

/** The seal at icon size, for slots that take an icon component (the Today tab). */
export function BrandSeal({ className }: { className?: string }) {
  return <BrandMark detail="seal" className={className} />;
}
