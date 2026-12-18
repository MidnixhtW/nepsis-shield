import { useId, type CSSProperties } from "react";

// Night watch prints every picture in dim red. HTML pictures take a CSS filter (motion.css), but the rosary and the
// prayer rope are drawn as SVG <image> elements, and Safari does not apply CSS filter functions to those. An SVG
// filter works in every browser, so each drawing carries these and its module CSS turns them on under Night watch.

// Keeps only the brightness of each pixel and puts it in the red channel, as the Night watch picture filter does.
function redMatrix(gain: number, lift = 0) {
  const [r, g, b] = [0.2126, 0.7152, 0.0722].map((weight) => (weight * gain).toFixed(4));
  return `${r} ${g} ${b} 0 ${lift}  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0`;
}

const LEVELS = {
  // Painted art: the cross, the icon, the angels, wood and glass beads.
  art: redMatrix(0.6),
  // Black wool is nearly black, so it is lifted further to show against the black page.
  wool: redMatrix(2.4, 0.03),
  // A prayed bead or knot stands out from the rest.
  lit: redMatrix(3, 0.2),
} as const;

/** The filters' ids, and a style that hands them to the module CSS as --night-art, --night-wool and --night-lit. */
export function useNightRedFilter() {
  const id = `night-red-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const style = {
    "--night-art": `url(#${id}-art)`,
    "--night-wool": `url(#${id}-wool)`,
    "--night-lit": `url(#${id}-lit)`,
  } as CSSProperties;
  return { id, style };
}

export function NightRedFilter({ id }: { id: string }) {
  return (
    <defs>
      {(Object.keys(LEVELS) as Array<keyof typeof LEVELS>).map((level) => (
        <filter key={level} id={`${id}-${level}`} colorInterpolationFilters="sRGB" x="0" y="0" width="1" height="1">
          <feColorMatrix type="matrix" values={LEVELS[level]} />
        </filter>
      ))}
    </defs>
  );
}
