// Pictures made with ElevenLabs for the prayer rope and the rosary: real-looking knots and beads, a bronze Orthodox cross and an icon of the Theotokos,
// cut out on transparent ground. Sources and the script that cuts them are in scripts/illustrations/.
export const ILLUSTRATION = {
  woolKnot: "/illustrations/wool-knot.webp",
  woodBead: "/illustrations/wood-bead.webp",
  blueBead: "/illustrations/blue-bead.webp",
  bronzeBead: "/illustrations/bronze-bead.webp",
  orthodoxCross: "/illustrations/orthodox-cross.webp",
  theotokosCentre: "/illustrations/theotokos-centre.webp",
} as const;

/** A counted knot catches the lamp's warm light: the black wool turns a dark gold. */
export const LIT_KNOT = "sepia(1) saturate(2.4) brightness(2.1)";
