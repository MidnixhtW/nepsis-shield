import type { SVGProps } from "react";

// The Me tab: a head and shoulders, drawn on the same 24px grid and stroke as the censer, Gospel book and dome.
export function MeIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <circle cx="12" cy="7.6" r="3.9" stroke="currentColor" strokeWidth="1.55" />
      <path d="M4.8 21c.4-4.6 3.1-7.3 7.2-7.3s6.8 2.7 7.2 7.3" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
