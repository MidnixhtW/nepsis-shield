import { ILLUSTRATION, LIT_KNOT } from "@/lib/illustrations";

// Single knots and beads of the prayer rope, for places that show them one at a time (the rope you pull). They are the
// same ElevenLabs photographs the whole rope in PrayerRopeLoop uses: black wool knots and amber wood beads.

function Here({ size }: { size: number }) {
  return <span aria-hidden className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d8b26a]/25 ring-[1.5px] ring-[#d8b26a]" style={{ width: size * 1.28, height: size * 1.28 }} />;
}

export function WoolKnot({ size = 26, lit = false, current = false }: { size?: number; lit?: boolean; current?: boolean }) {
  return (
    <span className="relative grid place-items-center" style={{ width: size, height: size }}>
      {current ? <Here size={size} /> : null}
      <img src={ILLUSTRATION.woolKnot} alt="" aria-hidden width={size} height={size} draggable={false} className="relative block select-none" style={lit ? { filter: LIT_KNOT } : undefined} />
    </span>
  );
}

export function WoodBead({ size = 22, current = false }: { size?: number; current?: boolean }) {
  return (
    <span className="relative grid place-items-center" style={{ width: size, height: size }}>
      {current ? <Here size={size} /> : null}
      <img src={ILLUSTRATION.woodBead} alt="" aria-hidden width={size} height={size} draggable={false} className="relative block select-none" />
    </span>
  );
}
