// The Stations of the Cross from the Saint Andrew Service Book (Antiochian Western Rite, 1996), printed pp. 127-146.
// Every word is as printed. Line breaks from the page are joined in prose; hymn stanzas keep their lines.
// The versicles are printed in small capitals; they are given here in capitals and small letters as the small-cap
// type shows them. The book marks the priest's parts "P." and the people's "R."; here they are labelled
// Leader and People so anyone may lead. Parts only a priest may say ("The Lord be with you") are left out.
import type { ServiceBlock } from "../services/types";
import type { BookService } from "./types";

const P = "Leader";
const R = "People";

type Station = {
  title: string;
  /** The station's first versicle, which differs in capitals on pp. 142-143. */
  adore?: [string, string];
  meditation: string;
  versicle: [string, string];
  prayer: string;
  hymn: string;
};

const ADORE: [string, string] = ["We adore Thee, O Christ, and we bless Thee:", "Because by Thy Cross Thou hast redeemed the world."];
const ADORE_LATE: [string, string] = ["We adore thee, O Christ, and we bless thee:", "Because by thy Cross thou hast redeemed the World."];

const STATIONS: Station[] = [
  {
    title: "I. JESUS is Condemned to Death",
    meditation:
      "Behold the Lord of justice standing before the judgment seat. Pilate washes his hands; the rulers of Judea take His blood upon their heads and on their children.",
    versicle: ["He spared not His own Son,", "But delivered Him up for all of us."],
    prayer:
      "O BLESSED LORD JESUS, condemned to death for our sins: Grant us true repentance, that, being washed in that stream which flows from Calvary through the Sacraments of thy Holy Church to the end of time, we may evermore serve Thee with pure hearts and minds; who now livest and reignest with the Father and the Holy Spirit, one God, world without end. Amen.",
    hymn: "See how Pilate makes ablution\nAs the crowd shouts “Crucify!”\nWho in cowardly surrender\nOwning Caesar, Christ deny\nThus condemning Him their Maker\nOn a shameful Cross to die.",
  },
  {
    title: "II. JESUS Receives the Cross.",
    meditation:
      "Behold the Lord in whom all things subsist, who led His people out of Egypt and into the land of milk and honey, now led off to death, carrying the instrument of His condemnation.",
    versicle: ["The Lord hath laid on Him the iniquity of us all.", "For the wickedness of my people He hath stricken Him."],
    prayer:
      "O BLESSED LORD JESUS, who hast taught us to pray, Thy will be done, and who hast said, Except ye take your Cross and follow Me, ye have no part in Me: Grant us by Thy grace cheerfully so to bear the slights and discouragements, the frustrations and temptations of the daily round with patience and humility, that we may be made one with Thee who bore Thy Cross for us, and who now livest and reignest with the Father and the Holy Spirit, one God, world without end. Amen.",
    hymn: "See Him shoulder now that burden\nBending ‘neath the accursed tree,\nAwesome lesson now providing\nHow at one with Him to be.\nWe must take our cross and follow\nIn the selfsame path as He.",
  },
  {
    title: "III. JESUS Falls the First Time.",
    meditation:
      "Behold the Lord by whom all things were made. He falls in the dust. His agony and bloody sweat, the rigours of His final trial, the mocking and the scourging now take their toll.",
    versicle: ["Surely He hath borne our griefs,", "And carried our sorrows."],
    prayer:
      "O BLESSED LORD JESUS, accept our humble thanks for that thou didst bear the full weight and pay the price of sin, that we might have its full weight lifted from our soul, who would be weighed down indeed and lost forever but for Thee and thine abiding grace; who now livest and reignest with the Father and the Holy Spirit, ever one God, world without end. Amen.",
    hymn: "He who lifts our fallen nature\nLow now falls amidst the din;\nBearing more than cross His burden\nGrievous load of all our sin,\nDeeper far more sharply cutting\nIs the weight He bears within.",
  },
  {
    title: "IV. JESUS Meets His Holy Mother.",
    meditation:
      "Behold the handmaid of the Lord together with her Son. The ancient Simeon’s word to her is now fulfilled: A sword shall pierce thine own soul also.",
    versicle: ["Yea, a sword shall pierce thine own soul also,", "That the thoughts of many hearts shall be revealed."],
    prayer:
      "O BLESSED LORD JESUS, at whose Presentation in the Temple the aged Simeon prophesied the piercing of the compassionate heart of the blessed Virgin Mary: Grant that we may be aided by her deep devotion and lifted by her prayers before Thee: who now livest and reignest with the Father and the Holy Spirit, ever one God, world without end. Amen.",
    hymn: "See we now His holy Mother\nGazing on her Son, once fair\nWho, with sweat and blood all matted\nThorny crown doth patient wear,\nSee fulfilled the early warning –\nAs her soul is pierced there.",
  },
  {
    title: "V. The Cross Is Laid on Saint Simon of Cyrene.",
    meditation:
      "Behold the Lord who holds the whole world in the hollow of His hand, now upheld by Simon, who was standing in the crowd, and whom soldiers pressed into service; who from his sharing in the Passion of our Lord became a Saint of the Holy Church.",
    versicle: ["Whosoever doth not bear his cross, and come after Me,", "Cannot be My disciple."],
    prayer:
      "O BLESSED LORD JESUS, who hast taught us to take up our cross and follow Thee; Grant us to grow through every burden of the daily round, that we may share our cross with Thee, who shared Thy Cross with blessed Simon; and who now livest and reignest with the Father and the Holy Spirit, ever one God, world without end. Amen.",
    hymn: "See how Simon, pressed to service\nBy the Roman soldiery,\nBears His cross and finds his master.\nSo by grace of God, may we,\nBearing all our load with patience –\nFind it even as did he.",
  },
  {
    title: "VI. Saint Veronica Wipes the Face of Jesus.",
    meditation:
      "Behold the Lord of beauty. Saint Veronica, who loves Him much, runs to cleanse His face; to whom the Church has given as a name her deed itself: veron ika, very image of the Lord, which legend says He left upon her cleansing cloth.",
    versicle: ["Hide not Thy face far from Me,", "Put not Thy servant away in anger."],
    prayer:
      "O BLESSED LORD JESUS, who hast taught us that inasmuch as we have been merciful to one of the least of Thy brethren, we have been so unto Thee; Grant us grace to be sensitive to the need of friend and foe alike; that like as the blessed Veronica found Thine image on the cloth which mercy gave, so may we bear imprinted upon our hearts the image of Thy love, who now livest and reignest with the Father and the Holy Spirit, ever one God, world without end. Amen.",
    hymn: "See we how the thoughtful maiden\nWho His holy face did lave,\nFinds His image firm imprinted\nOn the cross which mercy gave,\nSo do acts of kindness ever –\nJesus’ likeness deep engrave.",
  },
  {
    title: "VII. JESUS Falls the Second Time.",
    meditation:
      "Behold the Lord of heaven fallen to the earth again, its burdens on His shoulders. The Cross becomes the outward sign of all our sins, and sin’s intolerable weight.",
    versicle: ["But I am a worm and no man,", "The reproach of men, and despised of the people."],
    prayer:
      "O BLESSED LORD JESUS, who didst walk the lonely road of life to death itself that man might need never to be alone again; Help all who stumble in blindness of heart, searchings of mind, and loneliness of soul, that they may come to know Thee who art the light of the world, and who livest and reignest with the Father and the Holy Spirit, ever one God, world without end. Amen.",
    hymn: "Now we to the Father offer\nAll who suffer grievous pain,\nAs we contemplate how Jesus\nSorely laden falls again,\nWhile His bruised and bleeding body –\nPurples earth with sacred stain.",
  },
  {
    title: "VIII. JESUS Meets the Women of Jerusalem.",
    meditation:
      "Behold the Lord whom prophets long foretold; There follows Him a great company of disciples, of women which also bewail and lament Him to whom He prophesies: Daughters of Jerusalem, weep not for Me, but weep for yourselves and for your children: If they do these things in a green tree, what shall be done in the dry?",
    versicle: ["They that sow in tears,", "Shall reap in joy."],
    prayer:
      "O BLESSED LORD JESUS, who hast taught us to lay up for ourselves treasures in heaven, where neither moth nor rust doth corrupt, and where thieves break not through nor steal: Grant, that as we walk through the midst of this crumbling world, our hearts may be stayed on Thee who art the goal of all our striving and the answer to our restlessness; who now livest and reignest with the Father and the Holy Spirit, ever one God, world without end. Amen.",
    hymn: "Lo, the women loudly wailing,\nHear Messiah prophesy,\nWoeful tidings unto Salem,\nWho sent forth her King to die.\nKing eternal, may He show us,\nWhere our joy and true peace lie.",
  },
  {
    title: "IX. JESUS Falls a Third Time.",
    meditation: "Behold the Lord, who, when He has been lifted up, will draw all men unto Him, now falls a third and painful time.",
    versicle: ["He is brought as a sheep to the slaughter,", "And was mute as a lamb before the shearer."],
    prayer:
      "O BLESSED LORD JESUS, by the merits of this Thy holy Cross strengthen me, that I may never fall into grievous, willful sin; and should I, through carelessness or ignorance offend Thee; Grant that I may quickly turn to Thee with contrite heart, honest confession, and full purpose of amendment, to conquer all that ought not be in me; through Thy grace, who now livest and reignest with the Father and the Holy Spirit, ever one God, world without end. Amen.",
    hymn: "May the third, the fall most painful\nOn the stony path and steep,\nThat our sins may be forgiven,\nStir in us contrition deep:\nFill us with a firm desire\nHis most holy will to keep.",
  },
  {
    title: "X. JESUS Is Stripped of His Garments.",
    meditation:
      "Behold the Lord who clothed the world in beauty, who now submits, for love of man, to all man’s hatred. He is stripped of His clothing and prepared for the Cross.",
    versicle: ["They gave Me also gall for My meat:", "And in My thirst they gave Me vinegar to drink."],
    prayer:
      "O BLESSED LORD JESUS, now prepared for the gallows tree; Help us to strip off all false pride and to be clothed with sincerity of heart: Let love rule in our hearts and fill them so that no room remains for anger; let us rejoice in the success of others, and pray for them in their shortcomings, that we have no room for the cloak of envy; for lust, give us singleness of purpose; that all our desires may be lived in the pure crucible of this Thy holy sacrifice; Grant us for greed a love of holy poverty; for sloth a holy industry; for gluttony a wholesome discipline; that resisting all temptations of the world, the flesh, and the devil, we may live in faith, through hope, with love by Thee, who now livest and reignest with the Father and the Holy Spirit, one God, world without end. Amen.",
    // Printed so on p. 139: the first three lines are stanza X of the Stabat Mater (p. 146).
    hymn: "Unto Christ with pure emotion\nMay I raise my heart’s devotion,\nLove to read in every wound.\nGoes to casting of the die;\nStrip off from us all pretensions,\nAll our boasting nullify",
  },
  {
    title: "XI. JESUS Is Nailed to the Cross.",
    meditation:
      "Behold the Lord of love! The soldiers nail Him to the Cross; He praying to the Father for them, “Father, forgive them, for they know not what they do.”",
    versicle: ["They pierced My hands and My feet,", "I may tell all My bones: they stand and stare upon Me."],
    prayer:
      "O BLESSED LORD JESUS, stretching out Thine arms to the nails and praying for the nailers: May the light of Thy holy Gospel and the hearing of Thy sacramental grace reach out yet more and more ‘til all mankind shall nail its sins to the Cross for love of Thee; who now livest and reignest with the Father and the Holy Spirit, ever one God, world without end. Amen.",
    hymn: "See we how He prays forgiveness\nWhile the multitude doth rail,\nAs with brutal blows and heavy\nHammer strokes are plied on nail,\nMay we all our sin and rancor –\nOn that standard now impale.",
  },
  {
    title: "XII. JESUS Dies on the Cross.",
    meditation:
      "Behold the Lord of life and glory saying, “It is finished – Father, into Thy hands I commend My spirit.” The saving Victim is become the mighty Victor. Sin, Satan, and death are defeated. There is darkness over all the earth; the rocks are rent; the graves are open; the Veil of the Temple is torn in twain.",
    versicle: ["Christ became obedient unto death.", "Even the death of the Cross."],
    prayer:
      "O BLESSED LORD JESUS, whose sacred side was pierced that blood and water flowing out therefrom might reveal Thy death was by a broken heart: Accept the lowly offering of my heart’s love; and grant that dying unto self I may live only unto Thee, who died for me and now livest and reignest with the Father and the Holy Spirit, one God, world without end. Amen.",
    hymn: "Love and thanks and praise address we\nAs with gaze contemplative,\nSee we now where Christ our Saviour\nHung and died that we might live,\nAnd with lowly adoration –\nAll our hearts’ best off’ring give.",
  },
  {
    title: "XIII. The Body of JESUS Is Taken Down From the Cross.",
    adore: ADORE_LATE,
    meditation:
      "Behold the handmaid of the Lord, receiving into her hands the body of her Son, our Lord, His life work finished, His soul released, His victory won amidst defeat.",
    versicle: ["Her tears are on her cheeks.", "She hath none to comfort her."],
    prayer:
      "O BLESSED LORD JESUS, by the merits of Thy precious death and burial; Grant that all who mourn for the loss of loved ones may know the help of her prayers whose arms received Thy sacred Body; May the sure and certain hope of the Resurrection be unto them a strong staff with which to walk the paths ahead, guided by Thy light, who livest and reignest with the Father and the Holy Spirit, one God, world without end. Amen.",
    hymn: "Lo, her own soul sorely riven\nWith compassion’s piercing sword,\nMary now receives the body\nOf God’s only Son, our Lord,\nJesus, whom the world rejected –\nEvermore by hosts adored.",
  },
  {
    title: "XIV. The Body of JESUS Is Laid in the Tomb.",
    adore: ADORE_LATE,
    meditation:
      "Behold the Body of our Lord laid in Joseph's tomb: the penalty of Adam paid; the seed which, except it be sown, abides alone; now awaiting Resurrection and a harvest of the souls of men for ages yet untold.",
    versicle: ["Thou wilt not leave My soul in hell,", "Nor wilt thou suffer Thy Holy One to see corruption."],
    prayer:
      "O BLESSED LORD JESUS, who, whilst Thy sacred Body was at rest on the Sabbath didst in nether realms establish Thy reign and preach to the souls departed: Grant that naught on either side of the grave may ever separate us from Thy love, who, having harrowed hell and brought captivity captive, now livest and reignest with the Father and the Holy Spirit, ever one God, world without end. Amen.",
    hymn: "See we now our Saviour’s body\nBorne in sadness through the gloom,\nBlessed body sprung from Mary\nHallows now the rock-hewn tomb,\nThrough the sabbath, ‘til arising\nHe His glory shall assume.",
  },
];

/** The fourteen station titles as printed, without the roman numerals, in order. */
export const STANDREW_STATION_TITLES: string[] = STATIONS.map((s) => s.title.replace(/^[IVX]+\.\s+/, ""));

function stationBlocks(s: Station): ServiceBlock[] {
  const adore = s.adore ?? ADORE;
  return [
    { kind: "heading", text: s.title },
    { kind: "text", text: adore[0], who: P },
    { kind: "text", text: adore[1], who: R },
    { kind: "text", text: s.meditation },
    { kind: "text", text: "Holy God, Holy Mighty, Holy Immortal,", who: P },
    { kind: "text", text: "Have mercy upon us.", who: R },
    { kind: "text", text: s.versicle[0], who: P },
    { kind: "text", text: s.versicle[1], who: R },
    { kind: "text", text: "Let us pray." },
    { kind: "text", text: s.prayer },
    { kind: "verse", text: s.hymn },
  ];
}

const STABAT_MATER: string[] = [
  "I. By the Cross sad vigil keeping,\nStood the Mother, doleful weeping,\nWhere her Son extended hung.",
  "II. For her soul of joy bereaved,\nSmit with anguish, deeply grieved,\nLo, the piercing sword hath wrung.",
  "III. Oh, how sad and sore distressed,\nNow was she that Mother blessed\nOf the sole-begotten One!",
  "IV. Woe-begone with heart’s prostration,\nMother, meek, the bitter passion\nSaw she of her glorious Son.",
  "V. Who on Christ’s fond mother looking,\nSuch extreme affliction brooking,\nBorn of woman, would not weep?",
  "VI. Who on Christ’s fond Mother thinking,\nWith her Son in sorrow sinking,\nWould not share her sorrows deep?",
  "VII. For His people’s sins rejected,\nShe her Jesus unprotected\nSaw with thorns, with scourges rent.",
  "VIII. Saw her Son from judgment taken,\nHer beloved in death forsaken,\nTill His Spirit forth He sent.",
  "IX. Fount of love and holy sorrow,\nMother may my spirit borrow\nSomewhat of thy woe profound.",
  "X. Unto Christ with pure emotion\nMay I raise my heart’s devotion,\nLove to read in every wound.",
  "XI. Those five wounds of Jesus smitten\nMother! in my heart be written,\nDeep as in thine own they be.",
  "XII. Thou, my Saviour’s Cross who bearest,\nThou, my Son’s rebuke who sharest,\nLet me share them both with thee.",
  "XIII. Mine with thee be that sad station,\nThere to watch the great salvation\nWrought upon the atoning tree.",
  "XIV. To my parting soul be given\nEntrance at the gate of Heaven,\nAnd in Paradise a place.",
];

const blocks: ServiceBlock[] = [
  { kind: "heading", text: "Stations of the Cross" },
  { kind: "rubric", text: "(At the foot of the Altar)" },
  { kind: "text", text: "✠ In the Name of the Father, and of the Son, and of the Holy Spirit. Amen." },
  { kind: "text", text: "Christ, for our sakes, became obedient unto death.", who: P },
  { kind: "text", text: "Even the death of the cross.", who: R },
  { kind: "text", text: "By His own blood He entered once into the Holy Place.", who: P },
  { kind: "text", text: "Having obtained eternal redemption for us.", who: R },
  { kind: "text", text: "O Saviour of the world, who by Thy cross and Passion hast redeemed us,", who: P },
  { kind: "text", text: "Save and help us, we humbly beseech Thee, O Lord.", who: R },
  { kind: "text", text: "Let us pray." },
  {
    kind: "text",
    text: "O BLESSED LORD JESUS, who for the redemption of the world didst walk the way of the Cross and bore in Thy sinless self the sins of the many; Grant that we, following in Thy footsteps, may obtain increase of Thy love, and walk all the days of our life in Thy paths; who now livest and reignest with the Father and the Holy Spirit, ever one God, world without end. Amen.",
  },
  {
    kind: "rubric",
    text: "Enroute to each station there may be sung verses from the Pange Lingua or other appropriate hymn, e.g., Stabat Mater, which appears on pages 145–146.",
  },
  {
    kind: "verse",
    text: "Now let hearts be filled with wonder\nAs the Holy Way we trace,\nWhich our Saviour trod before us\nWho is first of all our race\nThat in gaining our salvation\nHe might blot out our disgrace",
  },
  ...STATIONS.flatMap(stationBlocks),
  { kind: "heading", text: "Doxology" },
  { kind: "rubric", text: "Before the Altar step, the DOXOLOGY is sung:" },
  {
    kind: "verse",
    text: "Glory be to God the Father\nGlory to his only Son,\nLowly victim, mighty Victor\nReigning now his conflict done,\nGlory to the Holy Spirit –\nWho from one with both is one. Amen.",
  },
  { kind: "text", text: "Let us pray.", who: P },
  {
    kind: "verse",
    text: "OUR FATHER, who art in heaven,\nhallowed be Thy Name.\nThy kingdom come.\nThy will be done\non earth, as it is in heaven.\nGive us this day our daily bread;\nand forgive us our trespasses,\nas we forgive those who trespass against us;\nAnd lead us not into temptation,\nbut deliver us from evil.\nFor Thine is the kingdom, and the power,\nand the glory, for ever and ever. Amen.",
  },
  {
    kind: "text",
    text: "HAIL, MARY, full of grace, the Lord is with thee. Blessed art thou among women, and blessed is the Fruit of thy womb, Jesus.",
    who: P,
  },
  { kind: "text", text: "Holy Mary, Mother of God, pray for us sinners now, and at the hour of our death. Amen.", who: R },
  {
    kind: "text",
    text: "O BLESSED LORD JESUS, Thou living Stone, rejected of the builders and become the Chief Stone of the corner; Grant that building upon Thy sure foundations, we may share in Thy everlasting habitations; who now livest and reignest with the Father in the unity of the Holy Spirit, ever one God, world without end. Amen.",
  },
  { kind: "heading", text: "Stabat Mater" },
  {
    kind: "rubric",
    text: "NOTE - in observing the Stations of the Cross, the verses of the Pange Lingua may be replaced with other appropriate hymns. The verses of the Stabat Mater are given here.",
  },
  ...STABAT_MATER.map((text): ServiceBlock => ({ kind: "verse", text })),
];

export const STANDREW_STATIONS: BookService = {
  id: "standrew-stations",
  title: "Stations of the Cross",
  when: "Fridays, and especially in Lent",
  summary:
    "The Way of the Cross as kept in the Antiochian Western Rite: opening versicles and prayer at the foot of the altar, then at each of the fourteen stations a versicle, a meditation, the Trisagion with a verse of Scripture, a collect and a verse of the Pange Lingua; the Doxology, the Lord’s Prayer and the Hail Mary at the altar step, and the Stabat Mater.",
  minutes: "40 min",
  book: "st-andrew-1996",
  pages: "127-146",
  westernOnly: true,
  text: { blocks },
};
