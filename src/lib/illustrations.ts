// Pictures made with ElevenLabs for the prayer rope and the rosary, drawn to match photos of a real black wool rope
// and a blue wood rosary, and cut out on transparent ground. Sources and the script that cuts them are in
// scripts/illustrations/.
export const ILLUSTRATION = {
  // The prayer rope: a black wool knot, an amber wood bead and the cross tied of knots.
  woolKnot: "/illustrations/rope-knot.webp",
  woodBead: "/illustrations/rope-bead.webp",
  ropeCross: "/illustrations/rope-cross.webp",
  // The rosary: blue wood beads, bronze beads for the Our Fathers, tan cord knots, the painted cross, the icon
  // centrepiece and the two angels that hang beside it.
  blueBead: "/illustrations/rosary-blue-bead.webp",
  bronzeBead: "/illustrations/rosary-bronze-bead.webp",
  cordKnot: "/illustrations/rosary-cord-knot.webp",
  orthodoxCross: "/illustrations/rosary-cross.webp",
  theotokosIcon: "/illustrations/rosary-icon.webp",
  angel: "/illustrations/rosary-angel.webp",
} as const;

/** A counted knot catches the lamp's warm light: the black wool turns a dark gold. */
export const LIT_KNOT = "sepia(1) saturate(2.4) brightness(2.1)";
