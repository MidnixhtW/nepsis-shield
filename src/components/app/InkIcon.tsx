import type { ReactNode } from "react";

// The tab bar's five marks, cut like the small woodcuts in an old prayer book: one flat ink, the lines carved out of it
// in the page's own colour. They take the colour of the word beside them, so every theme and Night watch can recolour
// them, and that word names the place, so they are hidden from screen readers.
export type InkIconName = "church" | "cross" | "book" | "candle" | "person";

const CUT = { fill: "none", stroke: "hsl(var(--page))" } as const;

const MARKS = {
  church: (
    <>
      <path d="M15.2 1h1.6v2h2v1.5h-2V8h-1.6V4.500h-2V3h2zM16 7c1 3 6 4.600 6 8.200 0 1.800-1.200 2.800-2.200 3.300h-7.600c-1-.5-2.200-1.500-2.200-3.300C10 11.600 15 10 16 7zM12.500 19.500h7V22h-7zM6 23h20v7h-7.500v-3a2.500 2.500 0 0 0-5 0v3H6z" />
      <path d="M13.500 12.500c-1.200 1.200-1.600 2.800-.8 4.500M16.500 11c-.8 2-.8 4 0 6" {...CUT} />
    </>
  ),
  // The three-bar cross of the app's own seal.
  cross: (
    <path d="M14.500 1.500h3V6H21v2.600h-3.500V12H26v3h-8.500v5.600l5.600 2.500-1.100 2.500-4.500-2V30.500h-3v-8.200l-5.600-2.500 1.100-2.500 4.500 2V15H6v-3h8.500V8.600H11V6h3.500z" />
  ),
  book: (
    <>
      <path d="M2 7c5-2 10-1.500 13.400 1v18C12 23.800 7 23.300 2 25zM30 7c-5-2-10-1.500-13.400 1v18c3.400-2.200 8.400-2.700 13.400-1z" />
      <path
        d="M5 11c3-.8 5.500-.5 7.500.4M5 14.500c3-.8 5.500-.5 7.500.4M5 18c3-.8 5.500-.5 7.500.4M27 11c-3-.8-5.500-.5-7.500.4M27 14.500c-3-.8-5.500-.5-7.500.4M27 18c-3-.8-5.500-.5-7.500.4"
        strokeWidth={1.2}
        {...CUT}
      />
    </>
  ),
  candle: (
    <>
      <path d="M16 2c2.500 3.200 3.600 5 3.600 7a3.600 3.600 0 0 1-7.200 0c0-2 1.100-3.800 3.600-7zM12.500 14.500h7V27h-7zM8 28h16v2.500H8z" />
      <path d="M15 16.500v8.500M17.300 18v7" {...CUT} />
      <path d="M6.500 9H9M23 9h2.500M8 3.500l2 1.500M24 3.500 22 5" fill="none" stroke="currentColor" strokeWidth={1.4} />
    </>
  ),
  person: (
    <>
      <circle cx="16" cy="10.500" r="8.500" fill="none" stroke="currentColor" strokeWidth={1.4} />
      <path d="M16 5a4.600 5.400 0 0 1 0 10.800A4.600 5.400 0 0 1 16 5zM5 30.500c0-7 4.500-10 11-10s11 3 11 10z" />
      <path d="M16 22v8.500M11 25l-1 5.500M21 25l1 5.500" {...CUT} />
    </>
  ),
} satisfies Record<InkIconName, ReactNode>;

export function InkIcon({ name, className }: { name: InkIconName; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false" data-ink={name} className={className}>
      {MARKS[name]}
    </svg>
  );
}
