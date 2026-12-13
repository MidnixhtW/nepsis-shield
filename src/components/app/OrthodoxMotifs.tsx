import type { SVGProps } from "react";
import { GLYPHS } from "@/components/app/drawings";

// The app's small line icons. They were drawn with ElevenLabs as one inked sheet, so they share a hand, and traced to
// paths (see drawings.ts). They take currentColor like any icon.

type MotifProps = SVGProps<SVGSVGElement>;

function Glyph({ name, className, ...props }: Omit<MotifProps, "name"> & { name: keyof typeof GLYPHS }) {
  return (
    <svg viewBox="0 0 480 480" className={className} aria-hidden="true" {...props}>
      <path d={GLYPHS[name]} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

export const CenserIcon = (props: MotifProps) => <Glyph {...props} name="censer" />;
export const ChurchDomeIcon = (props: MotifProps) => <Glyph {...props} name="church" />;
export const VigilLampIcon = (props: MotifProps) => <Glyph {...props} name="lamp" />;
export const GospelBookIcon = (props: MotifProps) => <Glyph {...props} name="gospel" />;
export const SaintHaloIcon = (props: MotifProps) => <Glyph {...props} name="saint" />;
export const PrayerRopeIcon = (props: MotifProps) => <Glyph {...props} name="rope" />;
export const ChaliceIcon = (props: MotifProps) => <Glyph {...props} name="chalice" />;
export const ThreeBarCrossIcon = (props: MotifProps) => <Glyph {...props} name="cross" />;
export const IconPanelIcon = (props: MotifProps) => <Glyph {...props} name="icon-panel" />;
/** The Me tab: a head and shoulders from the same sheet. */
export const MeIcon = (props: MotifProps) => <Glyph {...props} name="person" />;
