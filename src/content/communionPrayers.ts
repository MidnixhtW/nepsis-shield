// The prayers before Holy Communion and the thanksgiving after it, as shown in Preparing for Holy Communion.

export type CommunionPrayer = { title: string; lines: string[] };

export const COMMUNION_BEFORE: CommunionPrayer[] = [
  {
    title: "I believe, O Lord, and I confess",
    lines: [
      "I believe, O Lord, and I confess that Thou art truly the Christ, the Son of the living God, Who didst come into the world to save sinners, of whom I am first.",
      "And I believe that this is truly Thine own most pure Body, and that this is truly Thine own precious Blood. Therefore I pray Thee: have mercy upon me and forgive my transgressions, voluntary and involuntary, in word and in deed, in knowledge and in ignorance; and make me worthy to partake without condemnation of Thy most pure Mysteries, for the remission of sins and unto life everlasting. Amen.",
    ],
  },
  {
    title: "Of Thy Mystical Supper",
    lines: [
      "Of Thy Mystical Supper, O Son of God, accept me today as a communicant; for I will not speak of Thy Mystery to Thine enemies, neither like Judas will I give Thee a kiss; but like the thief will I confess Thee: Remember me, O Lord, in Thy Kingdom.",
    ],
  },
  {
    title: "Not unto judgment",
    lines: [
      "Not unto judgment nor unto condemnation be my partaking of Thy holy Mysteries, O Lord, but unto the healing of soul and body. Amen.",
    ],
  },
];

export const COMMUNION_AFTER: CommunionPrayer[] = [
  {
    title: "Glory to Thee, O God",
    lines: ["Glory to Thee, O God. Glory to Thee, O God. Glory to Thee, O God."],
  },
  {
    title: "Prayer of thanksgiving",
    lines: [
      "I thank Thee, O Lord my God, that Thou hast not rejected me, a sinner, but hast made me worthy to be a partaker of Thy holy Mysteries. I thank Thee that Thou hast permitted me, unworthy as I am, to commune of Thy most pure and heavenly Gifts.",
      "O Master, Lover of mankind, Who for our sake didst die and didst rise again, and gavest us these awesome and life-creating Mysteries for the good and sanctification of our souls and bodies: let them be for the healing of soul and body, the illumining of the eyes of my heart, a faith unashamed, a love unfeigned, and the attaining of Thy Kingdom. Amen.",
    ],
  },
  {
    title: "The Song of Simeon",
    lines: [
      "Lord, now lettest thou thy servant depart in peace, according to thy word: for mine eyes have seen thy salvation, which thou hast prepared before the face of all people; a light to lighten the Gentiles, and the glory of thy people Israel. (Luke 2:29-32)",
    ],
  },
];
