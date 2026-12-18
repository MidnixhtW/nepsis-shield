// Lay prayers and offices from the Orthodox Ritual of the Antiochian Western Rite Vicariate (2016 printing),
// used with the blessing of the Church. Texts are copied as printed; only page line breaks are joined, words split
// across lines are rejoined, and the chant pointing marks (/, *, the flex and the music syllable hyphens) are dropped.
import type { BookPrayer, BookService } from "./types";

export const RITUAL_PRAYERS: BookPrayer[] = [
  {
    "id": "ritual-litany-holy-name",
    "title": "The Litany of the Holy Name of Jesus",
    "section": "litany",
    "lines": [
      "Kyrie eleison. Kyrie eleison. Christe eleison.",
      "Christe eleison. Kyrie eleison. Kyrie eleison.",
      "Jesus, hear us, Jesus, hear us, Jesus, graciously hear us,",
      "Jesus, graciously hear us,",
      "God the Father of heaven, have mercy upon us.",
      "God the Son, Redeemer of the world, have mercy upon us.",
      "God the Holy Ghost, have mercy upon us.",
      "Holy Trinity, one God, have mercy upon us.",
      "Jesus, Son of the living God, have mercy upon us.",
      "Jesus, splendor of the Father, have mercy upon us.",
      "Jesus, brightness of the eternal light, have mercy upon us.",
      "Jesus, King of glory, have mercy upon us.",
      "Jesus, sun of justice, have mercy upon us.",
      "Jesus, Son of the Virgin Mary, have mercy upon us.",
      "Jesus, most lovable, have mercy upon us.",
      "Jesus, most admirable, have mercy upon us.",
      "Jesus, mighty God, have mercy upon us.",
      "Jesus, father of the world to come, have mercy upon us.",
      "Jesus, angel of great counsel, have mercy upon us.",
      "Jesus, most powerful, have mercy upon us.",
      "Jesus, most patient, have mercy upon us.",
      "Jesus, most obedient, have mercy upon us.",
      "Jesus, meek and humble of heart, have mercy upon us.",
      "Jesus, lover of chastity, have mercy upon us.",
      "Jesus, lover of us all, have mercy upon us.",
      "Jesus, God of peace, have mercy upon us.",
      "Jesus, author of life, have mercy upon us.",
      "Jesus, example of virtues, have mercy upon us.",
      "Jesus, zealous lover of souls, have mercy upon us.",
      "Jesus, our God, have mercy upon us.",
      "Jesus, our refuge, have mercy upon us.",
      "Jesus, father of the poor, have mercy upon us.",
      "Jesus, treasure of the faithful, have mercy upon us.",
      "Jesus, Good Shepherd, have mercy upon us.",
      "Jesus, true light, have mercy upon us.",
      "Jesus, eternal wisdom, have mercy upon us.",
      "Jesus, infinite goodness, have mercy upon us.",
      "Jesus, our way and our life, have mercy upon us.",
      "Jesus, joy of Angels, have mercy upon us.",
      "Jesus, king of Patriarchs, have mercy upon us.",
      "Jesus, master of the Apostles, have mercy upon us.",
      "Jesus, teacher of Evangelists, have mercy upon us.",
      "Jesus, strength of Martyrs, have mercy upon us.",
      "Jesus, light of Confessors, have mercy upon us.",
      "Jesus, purity of Virgins, have mercy upon us.",
      "Jesus, crown of all Saints, have mercy upon us.",
      "Be merciful unto us, spare us, O Jesus.",
      "Be merciful unto us, graciously hear us, Jesus.",
      "From all evil, Jesus, deliver us.",
      "From all sin, Jesus, deliver us.",
      "From thy wrath, Jesus, deliver us.",
      "From the snares of the devil, Jesus, deliver us.",
      "From the spirit of uncleanness, Jesus, deliver us.",
      "From everlasting death, Jesus, deliver us.",
      "From neglect of thy inspirations, Jesus, deliver us.",
      "Through the mystery of thy holy Incarnation, Jesus, deliver us.",
      "Through thy Nativity, Jesus, deliver us.",
      "Through thy infancy, Jesus, deliver us.",
      "Through thy most divine life, Jesus, deliver us.",
      "Through thy labors, Jesus, deliver us.",
      "Through thy agony and passion, Jesus, deliver us.",
      "Through thy Holy Cross, Jesus, deliver us.",
      "Through thy death and burial, Jesus, deliver us.",
      "Through thy Resurrection, Jesus, deliver us.",
      "Through thy Ascension, Jesus, deliver us.",
      "Through thine Institution of the most Holy Eucharist, Jesus, deliver us.",
      "Through thy joys, Jesus, deliver us.",
      "Through thy glory, Jesus, deliver us.",
      "O Lamb of God, who takest away the sins of the world, spare us, O Lord.",
      "O Lamb of God, who takest away the sins of the world, graciously hear us, O Lord.",
      "O Lamb of God, who takest away the sins of the world, have mercy upon us.",
      "Jesus, hear us. Jesus, graciously hear us.",
      "Let us pray: Lord Jesus Christ, who hast said: Ask, and you shall receive; seek, and you shall find; knock, and it shall be opened unto you; grant, we beseech thee, to us who ask, the gift of thy most divine love, that with all our heart, words, and deeds, we may love thee, and never cease to praise thee. Make us, O Lord, to have a perpetual fear and love of thy holy Name, for thou never failest to govern those whom thou dost bring up in thy steadfast love. Who livest and reignest with God the Father, in the unity of the Holy Ghost, ever one God, world without end. Amen."
    ],
    "book": "orthodox-ritual-2016",
    "page": 226,
    "westernOnly": true
  },
  {
    "id": "ritual-litany-blessed-virgin-mary",
    "title": "The Litany of the Blessed Virgin Mary",
    "section": "litany",
    "lines": [
      "Kyrie eleison. Kyrie eleison. Christe eleison.",
      "Christe eleison. Kyrie eleison. Kyrie eleison.",
      "O Christ, hear us. O Christ, hear us. O Christ, graciously hear us. O Christ, graciously hear us.",
      "O God the Father of heaven, have mercy upon us.",
      "O God the Son, Redeemer of the world, have mercy upon us.",
      "O God the Holy Ghost, have mercy upon us.",
      "Holy Trinity one God, have mercy upon us.",
      "Holy Mary, pray for us.",
      "Holy Mother of God, pray for us.",
      "Holy Virgin of virgins, pray for us.",
      "Mother of Christ, pray for us.",
      "Mother of divine grace, pray for us.",
      "Mother most pure, pray...",
      "Mother most chaste, pray...",
      "Mother, yet Virgin, pray...",
      "Mother unspotted, pray...",
      "Mother most amiable, pray...",
      "Mother most admirable, pray...",
      "Mother of good counsel, pray...",
      "Mother of our Creator, pray...",
      "Mother of our Savior, pray...",
      "Virgin most prudent, pray...",
      "Virgin most venerable, pray...",
      "Virgin most renowned, pray...",
      "Virgin most powerful, pray...",
      "Virgin most merciful, pray...",
      "Virgin most faithful, pray...",
      "Mirror of justice, pray...",
      "Seat of wisdom, pray...",
      "Cause of our joy, pray...",
      "Spiritual vessel, pray...",
      "Vessel of honor, pray...",
      "Singular vessel of devotion, pray...",
      "Mystical rose, pray...",
      "Tower of David, pray...",
      "Tower of ivory, pray...",
      "House of gold, pray...",
      "Ark of the covenant, pray...",
      "Gate of heaven, pray...",
      "Morning star, pray...",
      "Health of the sick, pray...",
      "Refuge of sinners, pray...",
      "Comfort of the afflicted, pray...",
      "Help of Christians, pray...",
      "Queen of angels, pray...",
      "Queen of Patriarchs, pray...",
      "Queen of Prophets, pray...",
      "Queen of Apostles, pray...",
      "Queen of Martyrs, pray...",
      "Queen of Confessors, pray...",
      "Queen of Virgins, pray...",
      "Queen of all Saints, pray...",
      "O Lamb of God, who takest away the sins of the world, spare us, O Lord.",
      "O Lamb of God, who takest away the sins of the world, graciously hear us, O Lord.",
      "O Lamb of God, who takest away the sins of the world, have mercy upon us.",
      "V. Pray for us, O holy Mother of God:",
      "R. That we may be made worthy of the promises of Christ.",
      "Let us pray: Grant that we thy servants, O Lord, may enjoy unfailing health of mind and body: and through the prayers of the ever blessed Virgin Mary in her glory, free us from our sorrows in this world and give us eternal happiness in the next. Through Christ our Lord. Amen.",
      "[Or, in place of the above, the Versicles and Prayers may be changed according to the season.]",
      "[From Advent to the Nativity of the Lord:]",
      "V. The Angel of the Lord declared unto Mary.",
      "R. And she conceived of the Holy Ghost.",
      "Let us pray: O Lord, whose Angel brought tidings to Mary of the Word made flesh in her womb: grant that we may be helped by her prayers who is truly the Mother of God. Through the same Christ our Lord. Amen.",
      "[From the Nativity of the Lord to the Purification of the Blessed Virgin Mary:]",
      "V. When thy child was born, thou didst remain a spotless Virgin.",
      "R. O Mother of God, pray to thy Son for us.",
      "Let us pray: O God, who through Mary’s virginal motherhood held out to us new hope of life: grant us to feel the power of her prayers, who brought forth among us the author of our life, our Lord Jesus Christ thy Son. Who with thee liveth and reigneth, world without end. Amen.",
      "[From the Purification to Easter and from Eastertide to Advent:]",
      "V. Pray for us, O holy Mother of God.",
      "R. That we may be made worthy of the promises of Christ.",
      "Let us pray: Grant that we thy servants, O Lord, may enjoy unfailing health of mind and body: and through the prayers of the ever blessed Virgin Mary in her glory, free us from our sorrows in this world and give us eternal happiness in the next. Through Christ our Lord. Amen.",
      "[In Eastertide:]",
      "V. Rejoice and be glad, O Virgin Mary, alleluia.",
      "R. For the Lord has risen indeed, alleluia.",
      "Let us pray: O God, who gavest joy to the whole world through the Resurrection of thy Son our Lord Jesus Christ: grant that we may obtain through his Virgin Mother, Mary, the joys of everlasting life. Through the same Christ our Lord. Amen."
    ],
    "book": "orthodox-ritual-2016",
    "page": 230,
    "westernOnly": true
  },
  {
    "id": "ritual-litany-st-joseph",
    "title": "The Litany of Saint Joseph",
    "section": "litany",
    "lines": [
      "Kyrie eleison. Kyrie eleison. Christe eleison.",
      "Christe eleison. Kyrie eleison. Kyrie eleison.",
      "O Christ, hear us. O Christ, hear us. O Christ, graciously hear us. O Christ, graciously hear us.",
      "O God the Father of heaven, have mercy upon us.",
      "O God the Son, Redeemer of the world, have mercy on us,",
      "O God the Holy Ghost, have mercy upon us.",
      "Holy Trinity, One God, have mercy on us,",
      "Holy Mary, pray for us.",
      "Holy Joseph, pray for us.",
      "Illustrious son of David, pray for us.",
      "Splendor of Patriarchs, pray for us.",
      "Spouse of the Mother of God, pray for us.",
      "Chaste guardian of the Virgin, pray...",
      "Foster-father of the Son of God, pray...",
      "Watchful defender of Christ, pray...",
      "Head of the Holy Family, pray...",
      "Joseph most just, pray...",
      "Joseph most pure, pray...",
      "Joseph most prudent, pray...",
      "Joseph most courageous, pray...",
      "Joseph most obedient, pray...",
      "Joseph most faithful, pray...",
      "Mirror of patience, pray...",
      "Lover of poverty, pray...",
      "Model of all who labor, pray...",
      "Glory of family life, pray...",
      "Safeguard of virgins, pray...",
      "Mainstay of families, pray...",
      "Solace of the afflicted, pray...",
      "Hope of the sick, pray...",
      "Patron of the dying, pray...",
      "Terror of demons, pray...",
      "Protector of Holy Church, pray...",
      "O Lamb of God, who takest away the sins of the world, spare us, O Lord.",
      "O Lamb of God... graciously hear us, O Lord.",
      "O Lamb of God... have mercy upon us.",
      "V. He made him Lord of his house.",
      "R. And ruler of all his substance.",
      "Let us pray: O God, who in thy unfathomable providence wast pleased to choose blessed Joseph for the spouse of thy most holy Mother: grant that we may deserve to have as our advocate in heaven him whom we revere as our protector on earth. Who livest and reignest world without end. Amen."
    ],
    "book": "orthodox-ritual-2016",
    "page": 234,
    "westernOnly": true
  },
  {
    "id": "ritual-for-thanksgiving",
    "title": "For Thanksgiving",
    "section": "western-occasions",
    "lines": [
      "TE DEUM LAUDAMUS",
      "WE PRAISE thee, O God; we acknowledge thee to be the Lord. All the earth doth worship thee, the Father everlasting.",
      "To thee all Angels cry aloud, the Heavens and all the Powers therein. To thee Cherubim and Seraphim continually do cry:",
      "Holy, holy, holy, Lord God of Sabaoth; Heaven and earth are full of the majesty of thy glory.",
      "The glorious company of the Apostles praise thee: the goodly fellowship of the prophets praise thee.",
      "The noble army of martyrs praise thee: the holy Church throughout all the world doth acknowledge thee,",
      "The Father of an infinite majesty, thine adorable, true, and only Son, also the Holy Ghost the Comforter.",
      "Thou art the King of glory, O Christ: thou art the everlasting Son of the Father.",
      "When thou tookest upon thee to deliver man, thou didst humble thyself to be born of a Virgin.",
      "When thou hadst overcome the sharpness of death, thou didst open the kingdom of heaven to all believers.",
      "Thou sittest at the right hand of God, in the glory of the Father.",
      "We believe that thou shalt come to be our judge: we therefore pray thee, help thy servants, whom thou hast redeemed with thy precious blood.",
      "Make them to be numbered with thy saints, in glory everlasting.",
      "O Lord, save thy people, and bless thine heritage; Govern them and lift them up for ever.",
      "Day by day we magnify thee; And we worship thy Name ever world without end.",
      "Vouchsafe, O Lord, to keep us this day without sin; O Lord, have mercy upon us, have mercy upon us.",
      "O Lord, let thy mercy be upon us; as our trust is in thee. O Lord, in thee have I trusted; Let me never be confounded.",
      "V. Blessed art thou, O Lord, the God of our fathers.",
      "R. And to be praised and glorified for ever.",
      "V. Let us bless the Father and the Son with the Holy Ghost.",
      "R. Let us praise and magnify him for ever.",
      "V. Blessed art thou, O Lord, in the firmament of heaven.",
      "R. And to be praised and glorified and exalted for ever.",
      "V. Bless the Lord, O my soul.",
      "R. And forget not all his benefits.",
      "V. O Lord, hear my prayer.",
      "R. And let my cry come unto thee.",
      "Let us pray: O God, of whose mercies there is no number, and of whose goodness the treasure is infinite: we render thanks to thy most gracious Majesty for the gifts thou hast bestowed upon us; always beseeching thy clemency, that as thou dost grant the petitions of them that ask thee, thou wilt never forsake them, but wilt prepare them for the greater rewards that still await them.",
      "O God, who hast taught the hearts of the faithful by the light of the Holy Spirit; grant that, by the gift of the same Spirit, we may be always truly wise; and ever rejoice in his consolation.",
      "O God, who allowest no one that puts his trust in thee to be stricken beyond endurance, but givest a gracious hearing to his prayer: we thank thee for having granted our petitions: and we pray that we may be delivered henceforth from all harm. Through Christ our Lord. Amen."
    ],
    "book": "orthodox-ritual-2016",
    "page": 239,
    "westernOnly": true
  },
  {
    "id": "ritual-to-invoke-the-holy-spirit",
    "title": "To Invoke the Holy Spirit",
    "section": "western-occasions",
    "lines": [
      "[The first verse of this hymn is sung kneeling; all stand for the remaining verses. The hymn is found at #136 in the St. Ambrose Hymnal.]",
      "VENI, CREATOR SPIRITUS",
      "Come, Holy Ghost, Creator blest...",
      "[And then is sung:]",
      "V. Send forth thy Spirit and they shall be made.",
      "R. And thou shalt renew the face of the earth.",
      "Let us pray: God, who didst teach the hearts of thy faithful people by the sending to them the light of thy Holy Spirit: grant us by the same spirit to have a right judgment in all things, and evermore to rejoice in his holy comfort. Through Christ, our Lord. Amen.",
      "[Or]",
      "O God, who hast taught the hearts of the faithful by the light of the Holy Spirit: grant that, by the gift of the same Spirit, we may be always truly wise, and ever rejoice in his consolation. Through Christ our Lord. Amen."
    ],
    "book": "orthodox-ritual-2016",
    "page": 242,
    "westernOnly": true
  },
  {
    "id": "ritual-for-the-harvest",
    "title": "For the Harvest",
    "section": "western-occasions",
    "lines": [
      "Let us pray for the harvest and the industries of our country:",
      "O Almighty God, we beseech thy mercy that thou wouldest ripen with thy blessing the fruits of the earth which thou hast created. Grant that thy people may be ever grateful for thy gifts, and fill with all good things the souls of them that hunger; that rich and poor may praise thy glorious Name. Through Christ our Lord. Amen.",
      "V. Vouchsafe, O Lord, to give and preserve the fruits of the earth.",
      "R. We beseech thee, hear us.",
      "V. Vouchsafe, O Lord, to bless the industries of the country.",
      "R. We beseech thee, hear us.",
      "Our Father... Hail Mary..."
    ],
    "book": "orthodox-ritual-2016",
    "page": 243,
    "westernOnly": true
  },
  {
    "id": "ritual-thanksgiving-for-the-harvest",
    "title": "In Thanksgiving for the Harvest",
    "section": "western-occasions",
    "lines": [
      "Let us return thanks to God for all the mercies he has shown to us, especially the harvest.",
      "O God, of whose mercies there is no number, and of whose goodness the treasure is infinite: we render thanks to thy most gracious Majesty for the gifts thou hast bestowed upon us, always beseeching thy clemency; that as thou grantest the petitions of them that ask thee, thou wilt never forsake them, but wilt prepare them for the greater rewards that still await them. Through Christ our Lord. Amen.",
      "Our Father... Hail Mary...."
    ],
    "book": "orthodox-ritual-2016",
    "page": 243,
    "westernOnly": true
  },
  {
    "id": "ritual-prayer-for-peace",
    "title": "Prayer for Peace",
    "section": "western-occasions",
    "lines": [
      "Give peace in our time, O Lord; because there is none other that fighteth for us, but only thou, O God.",
      "V. Peace be within thy walls.",
      "R. And plenteousness within thy palaces.",
      "Let us pray: O God, from whom all holy desires, all good counsels, and all just works do proceed: give unto thy servants that peace which the world cannot give; that both our hearts may be set to obey thy commandments, and also that by thee we, being defended from the fear of our enemies, may pass our time in rest and quietness. Through Christ our Lord. Amen.",
      "O God, from whom are holy desires, right counsels and just deeds, give to thy servants that peace which the world cannot give: that we may serve thee with our whole hearts, and live quiet lives under thy protection, free from the fear of our enemies. Through Christ our Lord. Amen."
    ],
    "book": "orthodox-ritual-2016",
    "page": 244,
    "westernOnly": true
  },
  {
    "id": "ritual-for-the-sick",
    "title": "For the Sick",
    "section": "western-occasions",
    "lines": [
      "Let us offer up our prayers in behalf of those who are sick, and of those especially who are members of this congregation.",
      "V. Heal thy servants, O Lord, that are sick, and put their trust in thee.",
      "R. Send them help, O Lord, and comfort from thy holy place.",
      "Let us pray: O Almighty and everlasting God, the eternal salvation of those who believe in thee, hear us in behalf of thy servants that are sick, for whom we humbly crave the help of thy mercy; that their health may be restored if thou seest that it is good for them, and they may render thanks to thee in thy Church. Through Christ our Lord. Amen."
    ],
    "book": "orthodox-ritual-2016",
    "page": 244,
    "westernOnly": true
  },
  {
    "id": "ritual-collect-day-of-death",
    "title": "Collect on the Day of Death or Burial",
    "section": "departed",
    "lines": [
      "[Collect on the Day of Death or Burial (which may also be said on the yearly anniversary).]",
      "O God, whose property is ever to have mercy and to forgive, we humbly entreat thee for the soul of thy servant (handmaid) N., which thou hast (this day) commanded to depart from this world: deliver it not into the hands of the enemy, neither forget it at the last, but command that it be received by thy holy Angels, and brought unto the fatherland of paradise; that forasmuch as he (she) hoped and believed in thee, he (she) may not undergo the pains of hell, but may obtain everlasting felicity. Through..."
    ],
    "book": "orthodox-ritual-2016",
    "page": 246,
    "westernOnly": true
  },
  {
    "id": "ritual-collect-third-seventh-thirtieth-day",
    "title": "Collect on the 3rd, 7th and 30th Day",
    "section": "departed",
    "lines": [
      "[Collect on the 3rd, 7th and 30th Day.]",
      "We beseech thee, O Lord, that thou wouldest vouchsafe to grant unto the soul of thy servant (handmaid) N., whose burial three (or seven or thirty) days since we now commemorate, the fellowship of thy Saints and elect: and that thou wouldest pour upon it the continual dew of thy mercy. Through..."
    ],
    "book": "orthodox-ritual-2016",
    "page": 246,
    "westernOnly": true
  },
  {
    "id": "ritual-collect-all-faithful-departed",
    "title": "Collect for all the faithful departed",
    "section": "departed",
    "lines": [
      "[Collect for all the faithful departed.]",
      "O God, the light of the souls that put their trust in thee, mercifully assist our prayers: and grant unto thy servants and handmaids that (here and) in all places do rest in Christ, to find a place of refreshment and the blessedness of thy rest, and to enjoy the glory of everlasting light. Through..."
    ],
    "book": "orthodox-ritual-2016",
    "page": 246,
    "westernOnly": true
  },
  {
    "id": "ritual-armed-forces",
    "title": "Prayers for Members of the Armed Forces",
    "section": "western-occasions",
    "lines": [
      "V. Our help is in the Name of the Lord.",
      "R. Who hath made heaven and earth.",
      "Let us pray: O God, who makest wars to cease, and by thine eternal might dost scatter the foes of them that put their trust in thee: assist, we pray thee, us thy servants who humbly call upon thy mercy; that we, being delivered from our enemies, may evermore give thanks unto thee in thy holy Church.",
      "O Lord God of hosts, stretch forth, we pray thee, thine almighty arm to strengthen and protect the soldiers of our country. Support them in the day of battle, and in the time of peace keep them safe from all evil; endue them with courage and loyalty; and grant that in all things they may serve without reproach; through Jesus Christ our Lord.",
      "[The following prayer may be added for those being deployed.]",
      "O eternal God, who alone spreadest out the heavens, and rulest the raging of the sea; we commend to thy almighty protection, thy servant (handmaid) N., for whose preservation as he (she) travels our prayers are desired. Guard him (her), we beseech thee, from all dangers, from sickness, from the violence of enemies, and from every evil. Conduct him (her) in safety in his (her) work and return him (her) to the haven of home and family. These things we pray through thy Son Jesus Christ our Lord, who with thee and the Holy Spirit liveth and reigneth ever One God, world without end. Amen."
    ],
    "book": "orthodox-ritual-2016",
    "page": 247,
    "westernOnly": true
  },
  {
    "id": "ritual-rogation-prayers",
    "title": "Rogation Prayers",
    "section": "western-occasions",
    "lines": [
      "[Which may be said at the end of the Litany.]",
      "May God, even our own God give us His blessing, and the earth bring forth her increase abundantly: that the sower may sow in joy, and the reapers gather their sheaves in gladness, and ever bless His Name.",
      "Almighty God, we beseech thy mercy that thou wouldest vouchsafe to bless the lands and multiply the harvests of thy servants, as thou didst bless those of the Patriarchs, Abraham, Isaac, and Jacob: that thy servants may have plenty, and that the poor and needy may bless thy glorious Name."
    ],
    "book": "orthodox-ritual-2016",
    "page": 248,
    "westernOnly": true
  }
];

export const RITUAL_SERVICES: BookService[] = [
  {
    "id": "ritual-litany-of-the-saints",
    "title": "The Litany of the Saints",
    "when": "At Rogationtide, in times of need, or any day you wish to call on all the saints.",
    "summary": "The great Western litany. It calls on the Holy Trinity, the Mother of God and the saints, then asks Christ to deliver us. Psalm 70 and its versicles follow. A priest or cantor leads and the people answer. The collects the book gives to the priest are left out.",
    "minutes": "15",
    "book": "orthodox-ritual-2016",
    "pages": "84-92",
    "westernOnly": true,
    "text": {
      "blocks": [
        {
          "kind": "rubric",
          "text": "When the Litanies are sung in procession, the following antiphon is recited:"
        },
        {
          "kind": "text",
          "text": "O Lord, arise, help us and deliver us for thy Name’s sake."
        },
        {
          "kind": "text",
          "text": "Ps. O God, we have heard with our ears: our Fathers have declared unto us."
        },
        {
          "kind": "text",
          "text": "Glory be to the Father and to the Son, and to the Holy Ghost. As it was in the beginning, is now and ever shall be, world without end. Amen."
        },
        {
          "kind": "text",
          "text": "O Lord, arise, help us and deliver us for thy Name’s sake."
        },
        {
          "kind": "rubric",
          "text": "All kneel. If there is to be a procession, it begins at the singing of Holy Mary..."
        },
        {
          "kind": "rubric",
          "text": "Priest or Cantor:"
        },
        {
          "kind": "verse",
          "text": "Kyrie eleison. Christe eleison. Kyrie eleison.\nO Christ, hear us. O Christ, graciously hear us."
        },
        {
          "kind": "verse",
          "text": "O God the Father of heaven, have mercy upon us.\nO God the Son, Redeemer of the world, have mercy upon us.\nO God the Holy Ghost, have mercy upon us.\nHoly Trinity, one God, have mercy upon us."
        },
        {
          "kind": "verse",
          "text": "Holy Mary, pray for us.\nHoly Mother of God, pray...\nHoly Virgin of virgins, pray...\nSt. Michael, pray...\nSt. Gabriel, pray...\nSt. Raphael, pray...\nAll ye holy Angels and Archangels, pray...\nAll ye holy orders of blessed Spirits, pray...\nSt. John the Baptist, pray...\nSt. Joseph, pray...\nAll ye holy Patriarchs and Prophets, pray...\nSt. Peter, pray...\nSt. Paul, pray...\nSt. Andrew, pray...\nSt. James, pray...\nSt. John, pray...\nSt. Thomas, pray...\nSt. James, pray...\nSt. Philip, pray...\nSt. Bartholomew, pray...\nSt. Matthew, pray...\nSt. Simon, pray...\nSt. Jude, pray...\nSt. Matthias, pray...\nSt. Barnabas, pray...\nSt. Luke, pray...\nSt. Mark, pray...\nAll ye holy Apostles and Evangelists, pray...\nAll ye holy Disciples of the Lord, pray...\nAll ye holy Innocents, pray...\nSt. Stephen, pray...\nSt. Laurence, pray...\nSt. Vincent, pray...\nSt. Fabian and St. Sebastian, pray...\nSt. John and St. Paul, pray...\nSt. Cosmas and St. Damian, pray...\nSt. Gervase and St. Protase, pray...\nAll ye holy Martyrs, pray...\nSt. Silvester, pray...\nSt. Gregory, pray...\nSt. Ambrose, pray...\nSt. Augustine, pray...\nSt. Jerome, pray...\nSt. Martin, pray...\nSt. Nicholas, pray...\nAll ye holy Bishops and Confessors, pray...\nAll ye holy Doctors, pray...\nSt. Anthony, pray...\nSt. Benedict, pray...\nAll ye holy Priests and Levites, pray...\nAll ye holy Monks and Hermits, pray...\n[St. Herman, pray...\nSt. Innocent, pray...\nSt. Tikhon, pray...\nSt. Juvenaly, pray...\nSt. Peter the Aleut, pray...\nSt. Alexis, pray...\nSt. Raphael of Brooklyn, pray...\nAll ye holy Enlighteners of North America, pray...]\nSt. Mary Magdalen, pray...\nSt. Agatha, pray...\nSt. Lucy, pray...\nSt. Agnes, pray...\nSt. Cecilia, pray...\nSt. Catherine, pray...\nSt. Anastasia, pray...\nAll ye holy Virgins and Widows, pray...\nAll ye holy men and women, Saints of God, intercede for us."
        },
        {
          "kind": "verse",
          "text": "Be thou merciful, spare us, O Lord.\nBe thou merciful, graciously hear us, O Lord.\nFrom all evil, deliver us, O Lord.\nFrom all sin, deliver...\nFrom thy wrath, deliver...\nFrom everlasting death, deliver...\nThrough the mystery of thy holy Incarnation, deliver...\nThrough thine Advent, deliver...\nThrough thy Nativity, deliver...\nThrough thy Baptism and holy Fasting, deliver...\nThrough thy Cross and Passion, deliver...\nThrough thy death and burial, deliver...\nThrough thy holy Resurrection, deliver...\nThrough thy wonderful Ascension, deliver...\nThrough the coming of the Holy Ghost the Paraclete, deliver...\nIn the day of judgment, deliver..."
        },
        {
          "kind": "verse",
          "text": "We sinners, beseech thee to hear us.\nThat thou wouldest spare us, we beseech thee to hear us.\nThat it may please thee to govern and preserve thy holy Church, we beseech...\nThat it may please thee to preserve our apostolic lord and all orders of the Church in thy true religion, we beseech...\nThat it may please thee to humble the enemies of holy Church, we beseech...\nThat it may please thee to give unto Christian kings and rulers peace and true concord, we beseech...\nThat it may please thee to strengthen, and preserve us in thy holy service, we beseech...\nThat thou wouldest reward all our benefactors with everlasting blessings, we beseech...\nThat it may please thee to give and preserve the fruits of the earth, we beseech...\nThat it may please thee to grant unto all the faithful departed rest eternal, we beseech...\nThat it may please thee graciously to hear us, we beseech...\nSon of God, we beseech..."
        },
        {
          "kind": "verse",
          "text": "O Lamb of God, who takest away the sins of the world, spare us, O Lord.\nO Lamb of God... graciously hear us, O Lord.\nO Lamb of God... have mercy upon us.\nO Christ, hear us. O Christ, graciously hear us."
        },
        {
          "kind": "rubric",
          "text": "At the Paschal Vigil the service continues with the Kyrie. At Rogation and other times the Litany continues as follows:"
        },
        {
          "kind": "text",
          "text": "Kyrie eleison. Christe eleison. Kyrie eleison."
        },
        {
          "kind": "text",
          "text": "Our Father: Who art in heaven..."
        },
        {
          "kind": "rubric",
          "text": "Then follows the Psalm."
        },
        {
          "kind": "heading",
          "text": "PSALM 70 Deus, in adjutorium"
        },
        {
          "kind": "verse",
          "text": "HASTE THEE, O God, to deliver me; make haste to help me, O Lord.\n2. Let them be ashamed and confounded that seek after my soul; let them be turned backward and put to confusion that wish me evil.\n3. Let them for their reward be soon brought to shame, that cry over me, There! there!\n4. But let all those that seek thee be joyful and glad in thee; and let all such as delight in thy salvation say alway, The Lord be praised.\n5. As for me, I am poor and in misery; haste thee unto me, O God.\n6. Thou art my helper, and my redeemer; O Lord, make no long tarrying.\nGlory be to the Father and to the Son, and to the Holy Ghost;\nAs it was in the beginning, is now and ever shall be, world without end. Amen."
        },
        {
          "kind": "verse",
          "text": "V. Save thy servants.\nR. My God, who put their trust in thee.\nV. Be unto us, O Lord, a strong tower.\nR. From the face of the enemy.\nV. Let the enemy have no advantage over us.\nR. Nor the son of wickedness approach to hurt us.\nV. O Lord, deal not with us after our sins.\nR. Neither reward us after our iniquities.\nV. Let us pray for our Metropolitan, N.\nR. The Lord preserve him and keep him alive, and make him blessed upon the earth, and deliver him not up to the will of his enemies.\nV. Let us pray for our Bishop N.\nR. The Lord preserve him and keep him alive, and make him blessed upon the earth, and deliver him not up to the will of his enemies.\nV. Let us pray for our benefactors.\nR. Vouchsafe, O Lord, for thy Name’s sake, to reward with eternal life all those who do us good. Amen.\nV. Let us pray for the departed.\nR. Rest eternal grant unto the, O Lord, and let light perpetual shine upon them.\nV. May they rest in peace.\nR. Amen.\nV. For our absent brethren.\nR. My God, save thy servants who put their trust in thee.\nV. Send them help, O Lord, from the sanctuary.\nR. And strengthen them out of Sion.\nV. O Lord, hear my prayer.\nR. And let my cry come unto thee.\nV. Let us pray..."
        },
        {
          "kind": "rubric",
          "text": "Prayers for use at the Rogation procession are found on p. 248."
        },
        {
          "kind": "verse",
          "text": "V. May the almighty and merciful Lord graciously hear us.\nR. Amen.\nV. ✠ And may the souls of the faithful through the mercy of God rest in peace.\nR. Amen."
        }
      ]
    }
  },
  {
    "id": "ritual-commendation-of-a-soul",
    "title": "Order of the Commendation of a Soul",
    "when": "At the bedside of a Christian who is dying, and straight after death.",
    "summary": "Prayers for the dying that family and friends may say at the bedside. A short litany of the saints comes first. Then come the prayers of commendation, the pleadings of the Passion, short prayers for the last moments, and the prayers when the soul has gone forth. The priest's part at the start is left out.",
    "minutes": "30",
    "book": "orthodox-ritual-2016",
    "pages": "93-104",
    "westernOnly": true,
    "text": {
      "blocks": [
        {
          "kind": "verse",
          "text": "Lord, have mercy on him (her).\nChrist, have mercy on him (her).\nLord, have mercy on him (her).\nHoly Mary, pray for him (her).\nAll holy Angels, and Archangels, pray for him (her).\nHoly Abel, pray for him (her).\nAll ye choirs of the Just, pray for him (her).\nHoly Abraham, pray for him (her).\nHoly John Baptist, pray for him (her).\nHoly Joseph, pray for him (her).\nAll holy Patriarchs and prophets, pray for him (her).\nHoly Peter, pray for him (her).\nHoly Paul, pray for him (her).\nHoly Andrew, pray for him (her).\nHoly John, pray for him (her).\nAll holy Apostles and Evangelists, pray for him (her).\nAll holy Disciples of the Lord, pray for him (her).\nAll holy Innocents, pray for him (her).\nHoly Stephen, pray for him (her).\nHoly Laurence, pray for him (her).\nAll holy Martyrs, pray for him (her).\nHoly Silvester, pray for him (her).\nHoly Gregory, pray for him (her).\nHoly Augustine, pray for him (her).\nAll holy bishops and Confessors, pray for him (her).\nHoly Benedict, pray for him (her).\nAll ye holy Monks and Hermits, pray for him (her).\nHoly Mary Magdalen, pray for him (her).\nHoly Lucy, pray for him (her).\nAll holy Virgins and widows, pray for him (her).\nAll ye Saints of God, both men and women, Intercede for him (her).\nBe thou merciful, Spare him (her), O Lord.\nBe thou merciful, Deliver him (her), O Lord.\nBe merciful, Deliver him (her), O Lord.\nFrom thy wrath, Deliver him (her), O Lord.\nFrom the peril of death, Deliver him (her), O Lord.\nFrom an evil death, Deliver him (her), O Lord.\nFrom the pains of hell, Deliver him (her), O Lord.\nFrom all evil, Deliver him (her), O Lord.\nFrom the power of the devil, Deliver him (her), O Lord.\nBy thy Nativity, Deliver him (her), O Lord.\nBy thy Cross and Passion, Deliver him (her), O Lord.\nBy thy Death and burial, Deliver him (her), O Lord.\nBy thy glorious Resurrection, Deliver him (her), O Lord.\nBy thy wondrous Ascension, Deliver him (her), O Lord.\nBy the grace of the Holy Ghost the Paraclete, Deliver him (her), O Lord.\nIn the day of Judgement, Deliver him (her), O Lord.\nWe sinners, beseech thee, hear us.\nThat thou wouldest spare him (her), we beseech thee, hear us.\nLord have mercy on him (her).\nChrist have mercy on him ( her).\nLord have mercy on him (her)."
        },
        {
          "kind": "rubric",
          "text": "Then, while the soul is troubled in the agony of its passing, the following Prayers are said:"
        },
        {
          "kind": "text",
          "text": "Go forth, Christian soul, from this world, in the Name of God the omnipotent Father, who created thee: in the Name of Jesus Christ, Son of the living God, who suffered for thee: in the Name of the Holy Spirit, who hath been poured out on thee: in the name of the glorious and holy Virgin Mary, Mother of God: in the name of blessed Joseph, illustrious spouse of the same Virgin: in the name of Angels and Archangels: in the name of Thrones and Dominations: in the name of Princedoms and of Powers: in the name of Virtues, Cherubim and Seraphim: in the name of Patriarchs and Prophets: in the name of holy Apostles and Evangelists: in the name of holy Martyrs and Confessors: in the name of holy Monks and Hermits: in the name of holy Virgins, and all Saints of God, both men and women. May thy place today be found in peace, and thy dwelling in holy Sion. Through the same Christ our Lord. Amen."
        },
        {
          "kind": "text",
          "text": "O merciful God, O gracious God, O God, who according to the multitude of thy mercies dost blot out the sins of them that repent, and by pardon and remission dost do away the guilt of their former offences: look mercifully on this thy servant (handmaid) N., and graciously hearken unto him (her), who by sincere confession doth seek remission of all his (her) sins. Renew in him (her), most loving Father, whatsoever hath been corrupted by earthly frailty, or decayed by the fraud of the devil: and join this member, which thou hast redeemed, to the unity of the body of the Church. Have mercy, O Lord, upon his (her) groaning, have mercy on his (her) tears: and forasmuch as he (she) putteth his (her) whole trust in thy mercy admit him (her) to the Sacrament of thy reconciliation. Through Christ our Lord. Amen."
        },
        {
          "kind": "rubric",
          "text": "Note that any or all of the following forms of devotion may be used, as time may permit."
        },
        {
          "kind": "text",
          "text": "I commend thee, dearest brother (sister), to almighty God, and commit thee to his care, whose creature thou art; that when thou shalt have paid the debt of all mankind by death, thou mayest return to thy Maker, who formed thee out of the dust of the earth."
        },
        {
          "kind": "text",
          "text": "When, therefore, thy soul shall depart from the body, may the shining company of the Angels meet thee: may the council of the Apostles draw near to thee: may the triumphant army of white-robed Martyrs come to meet thee: may the glorious band of Confessors, crowned with lilies, encompass thee: may the choir of joyful Virgins receive thee: and may an embrace of blessed repose enfold thee in the bosom of the Patriarchs: may Saint Joseph, the most loving Patron of the dying, lift thee up to great hope: may the holy Virgin Mary, Mother of God, graciously turn her eyes toward thee: may the face of Jesus Christ appear to thee gentle and joyful, and may He give thee a place among those who stand before him for ever."
        },
        {
          "kind": "text",
          "text": "Mayest thou never know the horror of darkness, nor the flames of hell, nor the bitter pains of eternal death. May the most wicked Satan, with his followers give way before thee: may he tremble at thy coming in the company of Angels, and flee away into the confusion of everlasting night. Let God arise, and let his enemies be scattered: let them also that hate him flee before him. Like as the smoke vanisheth, so shalt thou drive them away: and like as wax melteth at the fire, so let the ungodly perish at the presence of God: but let the righteous be glad and rejoice before God. May all the legions of hell be confounded and put to shame, and may the ministers of Satan not dare to stop thee in thy way."
        },
        {
          "kind": "text",
          "text": "May Christ, who was crucified for thee, deliver thee from torment. May Christ, who vouchsafed to die for thee, deliver thee from eternal death. May Christ, the Son of the living God, place thee in the ever-verdant pastures of his paradise: and may he, the true Shepherd number thee among his sheep. May he absolve thee from all thy sins, and place thee at his right hand, in the portion of his elect. Mayest thou behold thy Redeemer face to face, and standing alway in his presence, gaze with happy eyes on the open vision of truth. And thus placed amongst the ranks of the Blessed, mayest thou enjoy the sweetness of the contemplation of God for ever and ever. Amen."
        },
        {
          "kind": "text",
          "text": "Receive, O Lord, thy servant (handmaid), into the place of salvation for which he (she) hopeth through thy mercy. Amen."
        },
        {
          "kind": "verse",
          "text": "Deliver, O Lord, the soul of thy servant (handmaid), from all the dangers of hell, and from the bonds of punishment, and from all tribulations. Amen.\nDeliver, O Lord, the soul of thy servant (handmaid), as thou didst deliver Enoch and Elias from the common death of the world. Amen.\nDeliver, O Lord, the soul of thy servant (handmaid), as thou didst deliver Noah from the flood. Amen.\nDeliver, O Lord, the soul of thy servant (handmaid), as thou didst deliver Abraham from Ur of the Chaldees. Amen.\nDeliver, O Lord, the soul of thy servant (handmaid), as thou didst deliver Job from his afflictions. Amen.\nDeliver, O Lord, the soul of thy servant (handmaid), as thou didst deliver Isaac from the sacrifice, and from the hand of his father Abraham. Amen.\nDeliver, O Lord, the soul of thy servant (handmaid), as thou didst deliver Lot from Sodom and from the flame of fire. Amen.\nDeliver, O Lord, the soul of thy servant (handmaid), as thou didst deliver Moses from the hand of Pharaoh, king of the Egyptians. Amen.\nDeliver, O Lord, the soul of thy servant (handmaid), as thou didst deliver Daniel from the den of lions. Amen.\nDeliver, O Lord, the soul of thy servant (handmaid), as thou didst deliver the three children from the burning fiery furnace, and from the hand of the unjust king. Amen.\nDeliver, O Lord, the soul of thy servant (handmaid), as thou didst deliver Susanna from false accusation. Amen.\nDeliver, O Lord, the soul of thy servant (handmaid), as thou didst deliver David from the hand of King Saul, and from the hand of Goliath. Amen.\nDeliver, O Lord, the soul of thy servant (handmaid), as thou didst deliver Peter and Paul from prison. Amen.\nAnd as thou didst deliver the most blessed Thecla, thy Virgin and Martyr, from three most cuel torments, so vouchsafe to deliver the soul of this thy servant (handmaid), and make him (her) to rejoice with thee in heavenly felicity. Amen."
        },
        {
          "kind": "text",
          "text": "We commend to thee, O Lord, the soul of thy servant (handmaid) N., and we beseech thee, O Lord Jesu Christ, Savior of the world, that thou, who for him (her) sake didst of thy mercy come down to earth, wouldest not refuse him (her) a place in the bosom of thy Patriarchs. Acknowledge, O Lord, thy creature not made by strange gods, but by thee the only living and true God: for there is none other God beside thee, nor any works like unto thy works."
        },
        {
          "kind": "text",
          "text": "Make his (her) soul, O Lord, to rejoice in thy presence, and remember not his (her) old sins and excesses which have been provoked by the violence of evil desire. For though he (she) hath sinned, yet hath he (she) not denied the Father, the Son and the Holy Ghost, but hath believed, and hath had a zeal for God within him (her) and hath faithfully adored God, who made all things."
        },
        {
          "kind": "text",
          "text": "Remember not, O Lord, we beseech thee, the sins of his (her) youth and his (her) ignorances: but, according to thy great mercy, be mindful of him (her) in the brightness of thy glory. Let the heavens be opened to him (her), let the Angels rejoice with him (her). Receive thy servant (handmaid), O Lord, into thy kingdom."
        },
        {
          "kind": "text",
          "text": "Let Saint Michael, the Archangel of God, who merited the princedom of the heavenly host, receive him (her). Let the holy Angels of God come forth to meet him (her) and lead him (her) to the heavenly city Jerusalem. Let blessed Peter the Apostle, to whom by God were given the keys of the kingdom of heaven, receive him (her). Let Saint Paul the Apostle, who was counted worthy to be a vessel of election, assist him (her). Let Saint John the chosen Apostle of God, to whom were revealed the secrets of heaven, intercede for him (her). Let all the holy Apostles, to whom was given by the Lord the power of binding and loosing, pray for him (her)."
        },
        {
          "kind": "text",
          "text": "Let all the Saints and Elect of God, who in this world have suffered torments for the Name of Christ, intercede for him (her), that, loosed from the bonds of the flesh, he (she) may be worthy to attain unto the glory of the heavenly kingdom, through the gift of our Lord Jesus Christ: Who with the Father and the Holy Ghost, liveth and reigneth for ever and ever. Amen."
        },
        {
          "kind": "text",
          "text": "May the most merciful Virgin Mary, Mother of God who is a most kind comforter of the afflicted, commend the spirit of N., the servant (handmaid) of God, to her Son, that by her motherly intercession he (she) may not fear the terrors of death; but may enter rejoicing in her company into the mansion of that heavenly country which his (her) soul desireth. Amen."
        },
        {
          "kind": "text",
          "text": "To thee, I flee, holy Joseph, Patron of the dying; to thee, at whose blessed passing Jesus and Mary stood by, keeping watch; by this two-fold and most dear pledge, I earnestly commend the soul of this servant (handmaid) N., now laboring in its last agony; that through thy protection it may be delivered from the snares of the devil and from eternal death, and may be worthy to attain unto everlasting joys. Through the same Christ our Lord. Amen."
        },
        {
          "kind": "rubric",
          "text": "If the soul still lingers, there may be read this Gospel: John 17:1-26, and The Passion of our Lord Jesus Christ according to John (John 18 and 19)."
        },
        {
          "kind": "heading",
          "text": "A PLEADING OF THE PASSION IN THE NAME OF THE SICK PERSON"
        },
        {
          "kind": "verse",
          "text": "V. We adore thee, O Christ, and we bless thee.\nR. Because by thy holy Cross thou hast redeemed the world."
        },
        {
          "kind": "text",
          "text": "O God, who, for the redemption of the world didst deign to be born, to be circumcised, to be rejected by the Jews, and betrayed by the traitor Judas with a kiss, to be bound with chains, and led like an innocent lamb to the slaughter; to be ignominiously brought before Annas, Caiaphas, Pilate, and Herod; to be accused by false witnesses; to be vexed with scourges and reproaches; to be spit upon, to be crowned with thorns, to be buffeted, to be smitten with a reed, to be blindfolded, to be stripped of thy garments, to be nailed to a Cross, to be lifted up thereon, to be numbered among thieves; to be made to drink of gall and vinegar, and to be pierced with a spear:"
        },
        {
          "kind": "text",
          "text": "Do thou, O Lord, by these thy most holy sufferings, which I unworthy contemplate, and by thy holy Cross and death, deliver thy servant (handmaid) from the pains of hell, and vouchsafe to lead him (her) whither thou didst lead the thief who was crucified with thee: Who livest and reignest with the father and the Holy Spirit, world without end. Amen."
        },
        {
          "kind": "rubric",
          "text": "Then may be said Psalms 118 Confitemini Domino, and 119:1-32, Beati immaculati."
        },
        {
          "kind": "heading",
          "text": "THREE DEVOUT AND PROFITABLE PLEADINGS"
        },
        {
          "kind": "rubric",
          "text": "The first time:"
        },
        {
          "kind": "verse",
          "text": "Kyrie eleison.\nChriste eleison.\nKyrie eleison.\nOur Father...\nHail Mary..."
        },
        {
          "kind": "text",
          "text": "O Lord Jesu Christ, I beseech thee, by thy most holy agony, and the prayer which thou didst offer for us on the Mount of Olives, when thy sweat was, as it were, drops of blood falling upon the earth: that thou wouldest vouchsafe to offer to God the Father almighty, for all the sins of this thy servant (handmaid), N., the bloody sweat, which in thine exceeding sorrow even unto death, thou didst abundantly shed for us. And deliver him (her) in this hour of his (her) death, from all anguish and punishment which for his (her) sins he (she) fears he (she) has deserved. Who livest and reignest with the same Father and the Holy Ghost, God, world without end. Amen."
        },
        {
          "kind": "rubric",
          "text": "The second time:"
        },
        {
          "kind": "verse",
          "text": "Kyrie eleison\nChriste eleison.\nKyrie eleison.\nOur Father...\nHail Mary..."
        },
        {
          "kind": "text",
          "text": "O Lord Jesu Christ, who for us didst vouchsafe to die upon the Cross, I beseech thee that thou wouldest vouchsafe to offer and present to God the Father almighty, for the soul of this thy servant (handmaid), N. All the bitterness of thy Passion and of thy sufferings, which thou didst endure on the Cross for us miserable sinners, especially in that hour when thy most holy soul went forth from thy most holy body. And deliver him (her) in this hour of his (her) death, from all sins he (she) fears he (she) has deserved: Who livest and reignest with the same Father and the Holy Ghost, God, world without end. Amen."
        },
        {
          "kind": "rubric",
          "text": "The third time:"
        },
        {
          "kind": "verse",
          "text": "Kyrie eleison.\nChriste eleison.\nKyrie eleison.\nOur Father...\nHail Mary..."
        },
        {
          "kind": "text",
          "text": "O Lord Jesu Christ, who by the mouth of the Prophet hast said: I have loved thee with an everlasting love, and therefore with loving kindness have I drawn thee: I beseech thee, by that same love which drew thee down from heaven to earth to endure all thy bitter sufferings, to offer and present them before God the Father almighty, for the soul of this thy servant (handmaid) N., and deliver him (her) from all the suffering and punishment which for his (her) sins he (she) fears he (she) has deserved. And save his (her) soul in this hour of his (her) departure. Open to him (her) the gate of life, and make him (her) to rejoiced with thy Saints in everlasting glory."
        },
        {
          "kind": "text",
          "text": "And do thou also, O most loving Lord Jesu Christ, who hast redeemed us by thy most precious blood, have mercy upon the soul of this thy servant (handmaid), and vouchsafe to lead it to the ever-verdant and pleasant land of Paradise that he (she), who can nevermore be separated from thee and thine elect, may live to thee in perfect love: Who livest and reignest with the same Father and the Holy Ghost, God, world without end. Amen."
        },
        {
          "kind": "heading",
          "text": "WHEN THE SOUL IS ABOUT TO DEPART"
        },
        {
          "kind": "rubric",
          "text": "Ejaculations that may be oft repeated:"
        },
        {
          "kind": "verse",
          "text": "JESUS. JESUS. JESUS.\nInto Thy hands, O Lord, I commend my spirit.\nO Lord Jesu Christ, receive my spirit.\nHoly Mary, pray for me.\nMary, mother of grace, mother of mercy, do thou protect me from the enemy, and receive me in the hour of death.\nHoly Joseph, pray for me.\nHoly Joseph, with the blessed Virgin thy Spouse, open unto me the bosom of divine mercy.\nJesus, Mary, Joseph, I give you my heart and my soul.\nJesus, Mary, Joseph, be with me in the last agony.\nJesus, Mary, Joseph, in peace may I sleep and take my rest with you."
        },
        {
          "kind": "rubric",
          "text": "When the soul has gone forth from the body the following Responsory shall be said straightway:"
        },
        {
          "kind": "text",
          "text": "Come to his (her) aid, ye Saints of God; come to meet him (her) ye Angels of the Lord, Receiving his (her) soul, Offering it in the sight of the Most High."
        },
        {
          "kind": "text",
          "text": "May Christ receive thee, who hath called thee, and may the Angels lead thee to Abraham’s bosom."
        },
        {
          "kind": "text",
          "text": "Receiving his (her) soul Offering it in sight of the Most high."
        },
        {
          "kind": "text",
          "text": "Rest eternal grant unto him (her), O Lord, and let light perpetual shine upon him (her) Offering it in the sight of the Most High."
        },
        {
          "kind": "text",
          "text": "Kyrie eleison. Christe eleison. Kyrie eleison."
        },
        {
          "kind": "text",
          "text": "Our Father..."
        },
        {
          "kind": "verse",
          "text": "V. Rest eternal grant unto him (her) O Lord.\nR. And let light perpetual shine upon him (her).\nV. From the gate of hell.\nR. Deliver his (her) soul, O Lord.\nV. May he (she) rest in peace.\nR. Amen.\nV. O Lord, hear my prayer.\nR. And let my cry come unto thee."
        },
        {
          "kind": "text",
          "text": "Let us pray: Unto thee, O Lord, we commend the soul of thy servant (handmaid) N., that being dead to the world he (she) may live to thee: and whatsoever sins through the frailty of his (her) earthly conversation he (she) hath committed, do thou by the pardon of thy most merciful goodness cleanse away. Through Christ our Lord. Amen."
        },
        {
          "kind": "rubric",
          "text": "If the Departed be a Priest or Bishop, after his name shall be added the words: the Priest (or Bishop)."
        }
      ]
    }
  },
  {
    "id": "ritual-vespers-of-the-departed",
    "title": "Vespers of the Departed",
    "when": "In the evening on the day of death or burial, on the anniversary, or any time you pray for the dead.",
    "summary": "The evening Office of the Dead. Five psalms with their antiphons, the Magnificat, then the Lord's Prayer, versicles and collects for the departed. The people sing the even numbered verses of the psalms. In church a priest says the collects. The book does not keep them to him, so a family may pray the whole office.",
    "minutes": "25",
    "book": "orthodox-ritual-2016",
    "pages": "110-117",
    "westernOnly": true,
    "text": {
      "blocks": [
        {
          "kind": "rubric",
          "text": "The Office begins with the antiphon."
        },
        {
          "kind": "text",
          "text": "I will walk before the Lord in the land of the living."
        },
        {
          "kind": "rubric",
          "text": "The congregation sings the even numbered verses of the Psalms."
        },
        {
          "kind": "heading",
          "text": "PSALM 116 Dilexi, quoniam"
        },
        {
          "kind": "verse",
          "text": "MY DElight is in the Lord; because he hath heard the voice of my prayer;\n2. Because he hath inclined his ear unto me; therefore will I call upon him as long as I live.\n3. The snares of death compassed me round about, and the pains of hell gat hold upon me.\n4. I found trouble and heaviness; then called I upon the Name of the Lord; O Lord, I beseech thee, deliver my soul.\n5. Gracious is the Lord, and righteous; yea, our God is merciful.\n6. The Lord preserveth the simple: I was in misery, and he helped me.\n7. Turn again then unto thy rest, O my soul; for the Lord hath rewarded thee.\n8. And why? thou hast delivered my soul from death, mine eyes from tears, and my feet from falling.\n9. I will walk before the Lord in the land of the living.\nRest eternal grant unto them, O Lord.\nAnd let light perpetual shine upon them."
        },
        {
          "kind": "rubric",
          "text": "The Antiphon is repeated:"
        },
        {
          "kind": "text",
          "text": "I will walk before the Lord in the land of the living."
        },
        {
          "kind": "rubric",
          "text": "Antiphon:"
        },
        {
          "kind": "text",
          "text": "Woe is me, for my sojourning is prolonged."
        },
        {
          "kind": "heading",
          "text": "PSALM 120 Ad Dominum"
        },
        {
          "kind": "verse",
          "text": "WHEN I was in trouble, I called upon the Lord, and he heard me.\n2. Deliver my soul, O Lord, from lying lips, and from a deceitful tongue.\n3. What reward shall be given or done unto thee, thou false tongue? even mighty and sharp arrows, with hot burning coals.\n4. Woe is me, that I am constrained to dwell with Mesech, and to have my habitation among the tents of Kedar!\n5. My soul hath long dwelt among them that are enemies unto peace.\n6. I labor for peace; but when I speak unto them thereof, they make them ready to battle.\nRest eternal grant unto them, O Lord.\nAnd let light perpetual shine upon them."
        },
        {
          "kind": "rubric",
          "text": "The Antiphon is repeated:"
        },
        {
          "kind": "text",
          "text": "Woe is me, for my sojourning is prolonged."
        },
        {
          "kind": "rubric",
          "text": "Antiphon:"
        },
        {
          "kind": "text",
          "text": "The Lord shall preserve thee from all evil: yea it is even he that shall keep thy soul."
        },
        {
          "kind": "heading",
          "text": "PSALM 121 Levavi oculos"
        },
        {
          "kind": "verse",
          "text": "I WILL lift up mine eyes unto the hills; from whence cometh my help?\n2. My help cometh even from the Lord, who hath made heaven and earth.\n3. He will not suffer thy foot to be moved; and he that keepeth thee will not sleep.\n4. Behold, he that keepeth Israel shall neither slumber nor sleep.\n5. The Lord himself is thy keeper; the Lord is thy defense upon thy right hand;\n6. So that the sun shall not burn thee by day, neither the moon by night.\n7. The Lord shall preserve thee from all evil; yea, it is even he that shall keep thy soul.\n8. The Lord shall preserve thy going out, and thy coming in, from this time forth forevermore.\nRest eternal grant unto them, O Lord.\nAnd let light perpetual shine upon them."
        },
        {
          "kind": "rubric",
          "text": "The Antiphon is repeated:"
        },
        {
          "kind": "text",
          "text": "The Lord shall preserve thee from all evil: yea it is even he that shall keep thy soul."
        },
        {
          "kind": "rubric",
          "text": "Antiphon:"
        },
        {
          "kind": "text",
          "text": "If thou, Lord, wilt be extreme to mark what is done amiss: O Lord, who may abide it?"
        },
        {
          "kind": "heading",
          "text": "PSALM 130 De profundis"
        },
        {
          "kind": "verse",
          "text": "OUT OF the deep have I called unto thee, O Lord; Lord, hear my voice.\n2. O let thine ears consider well the voice of my complaint.\n3. If thou, Lord, wilt be extreme to mark what is done amiss, O Lord, who may abide it?\n4. For there is mercy with thee; therefore shalt thou be feared.\n5. I look for the Lord; my soul doth wait for him; in his word is my trust.\n6. My soul fleeth unto the Lord before the morning watch; I say, before the morning watch.\n7. O Israel, trust in the Lord; for with the Lord there is mercy, and with him is plenteous redemption.\n8. And he shall redeem Israel from all his sins.\nRest eternal grant unto them, O Lord.\nAnd let light perpetual shine upon them."
        },
        {
          "kind": "rubric",
          "text": "The Antiphon is repeated:"
        },
        {
          "kind": "text",
          "text": "If thou, Lord, wilt be extreme to mark what is done amiss: O Lord, who may abide it?"
        },
        {
          "kind": "rubric",
          "text": "Antiphon:"
        },
        {
          "kind": "text",
          "text": "Despise not, O Lord, the works of thine own hands."
        },
        {
          "kind": "heading",
          "text": "PSALM 138 Confitebor tibi"
        },
        {
          "kind": "verse",
          "text": "I WILL give thanks unto thee, O Lord, with my whole heart; even before the gods will I sing praise unto thee.\n2. I will worship toward thy holy temple, and praise thy Name, because of thy loving-kindness and truth; for thou hast magnified thy Name, and thy word, above all things.\n3. When I called upon thee, thou heardest me; and enduedst my soul with much strength.\n4. All the kings of the earth shall praise thee, O Lord; for they have heard the words of thy mouth.\n5. Yea, they shall sing of the ways of the Lord, that great is the glory of the Lord.\n6. For though the Lord be high, yet hath he respect unto the lowly; as for the proud he beholdeth them afar off.\n7. Though I walk in the midst of trouble, yet shalt thou refresh me; thou shalt stretch forth thy hand upon the furiousness of mine enemies, and thy right hand shall save me.\n8. The Lord shall make good his loving-kindness toward me; yea, thy mercy, O Lord, endureth for ever; despise not then the works of thine own hands.\nRest eternal grant unto them, O Lord.\nAnd let light perpetual shine upon them."
        },
        {
          "kind": "rubric",
          "text": "The Antiphon is repeated:"
        },
        {
          "kind": "text",
          "text": "Despise not, O Lord, the works of thine own hands."
        },
        {
          "kind": "verse",
          "text": "V. I heard a voice from heaven saying unto me.\nR. Blessed are the dead which die in the Lord."
        },
        {
          "kind": "rubric",
          "text": "Antiphon:"
        },
        {
          "kind": "text",
          "text": "All that the Father giveth me shall come to me and him that cometh to me I will in no wise cast out."
        },
        {
          "kind": "heading",
          "text": "MAGNIFICAT"
        },
        {
          "kind": "verse",
          "text": "MY SOUL doth magnify the Lord, and my spirit hath rejoiced in God my Savior.\nFOR HE hath regarded the lowliness of his handmaiden.\nFOR BEhold from henceforth all generations shall call me blessed.\nFOR HE that is mighty hath magnified me; and holy is his Name.\nAND HIS mercy is on them that fear him throughout all generations.\nHE HATH showed strength with his arm; he hath scattered the proud in the imagination of their hearts.\nHE HATH put down the mighty from their seat, and hath exalted the humble and meek.\nHE HATH filled the hungry with good things; and the rich he hath sent empty away.\nHE REmembering his mercy hath holpen his servant Israel; as he promised to our forefathers, Abraham and his seed for ever.\nRest eternal grant unto them, O Lord.\nAnd let light perpetual shine upon them."
        },
        {
          "kind": "rubric",
          "text": "Antiphon:"
        },
        {
          "kind": "text",
          "text": "All that the Father giveth me shall come to me: and him that cometh to me I will in no wise cast out."
        },
        {
          "kind": "rubric",
          "text": "Then shall be said:"
        },
        {
          "kind": "text",
          "text": "Our Father..."
        },
        {
          "kind": "rubric",
          "text": "And the prayer continues in silence as far as:"
        },
        {
          "kind": "verse",
          "text": "V. And lead us not into temptation.\nR. But deliver us from evil.\nV. From the gate of hell.\nR. Deliver his soul, O Lord.\nV. May he rest in peace.\nR. Amen.\nV. O Lord, hear my prayer.\nR. And let my cry come unto thee."
        },
        {
          "kind": "text",
          "text": "Let us pray: Absolve, O Lord, we beseech thee, the soul of thy servant (handmaid), N., that being dead to the world, he (she) may live to thee; and whatsoever through carnal frailness he (she) hath committed in his (her) earthly conversation, do thou by the pardon of thy most merciful goodness cleanse away. Through Jesus Christ, thy Son, our Lord, who with thee and the Holy Spirit liveth and reigneth, ever one God, world without end. Amen."
        },
        {
          "kind": "text",
          "text": "Absolve, we beseech thee, O Lord, the soul of thy servant (handmaid) N., from every bond of sin: that in the glory of the resurrection he (she) may be raised up amid thy Saints and elect unto newness of life. Through Christ our Lord. Amen."
        },
        {
          "kind": "text",
          "text": "O God, the giver of pardon and lover of man’s salvation: we beseech thee of thy mercy to grant; that the brethren, kinsfolk, and benefactors of our congregation who have passed out of this world, may at the intercession of blessed Mary ever Virgin and of all thy Saints attain unto the fellowship of eternal blessedness. Through Jesus Christ thy Son, our Lord, who with thee and the Holy Spirit liveth and reigneth, ever one God, world without end. Amen."
        },
        {
          "kind": "verse",
          "text": "V. Rest eternal grant unto them, O Lord.\nR. And let light perpetual shine upon them.\nV. May they rest in peace. R. Amen."
        }
      ]
    }
  },
  {
    "id": "ritual-lauds-of-the-departed",
    "title": "Lauds of the Dead",
    "when": "In the morning on the day of death or burial, on the anniversary, or any time you pray for the dead.",
    "summary": "The morning Office of the Dead. Psalms 51, 65, 63 and 150 with the Song of Hezekiah, each with its antiphon, then the Benedictus, the Lord's Prayer, versicles and collects for the departed. In church a priest says the collects. The book does not keep them to him, so a family may pray the whole office.",
    "minutes": "25",
    "book": "orthodox-ritual-2016",
    "pages": "118-127",
    "westernOnly": true,
    "text": {
      "blocks": [
        {
          "kind": "rubric",
          "text": "The Office begins with the antiphon."
        },
        {
          "kind": "text",
          "text": "The bones which thou hast broken shall rejoice in the Lord."
        },
        {
          "kind": "heading",
          "text": "PSALM 51 Miserere mei, Deus"
        },
        {
          "kind": "verse",
          "text": "HAVE MERcy upon me, O God, after thy great goodness; according to the multitude of thy mercies do away mine offenses.\n2. Wash me throughly from my wickedness, and cleanse me from my sin.\n3. For I acknowledge my faults, and my sin is ever before me.\n4. Against thee only have I sinned, and done this evil in thy sight; that thou mightest be justified in thy saying, and clear when thou shalt judge.\n5. Behold, I was shapen in wickedness, and in sin hath my mother conceived me.\n6. But lo, thou requirest truth in the inward parts, and shalt make me to understand wisdom secretly.\n7. Thou shalt purge me with hyssop, and I shall be clean; thou shalt wash me, and I shall be whiter than snow.\n8. Thou shalt make me hear of joy and gladness, that the bones which thou hast broken may rejoice.\n9. Turn thy face from my sins, and put out all my misdeeds.\n10. Make me a clean heart, O God, and renew a right spirit within me.\n11. Cast me not away from thy presence, and take not thy holy Spirit from me.\n12. O give me the comfort of thy help again, and stablish me with thy free Spirit.\n13. Then shall I teach thy ways unto the wicked, and sinners shall be converted unto thee.\n14. Deliver me from blood-guiltiness, O God, thou that art the God of my health; and my tongue shall sing of thy righteousness.\n15. Thou shalt open my lips, O Lord, and my mouth shall show thy praise.\n16. For thou desirest no sacrifice, else would I give it thee; but thou delightest not in burnt-offerings.\n17. The sacrifice of God is a troubled spirit: a broken and contrite heart, O God, shalt thou not despise.\n18. O be favorable and gracious unto Zion; build thou the walls of Jerusalem.\n19. Then shalt thou be pleased with the sacrifice of righteousness, with the burnt-offerings and oblations; then shall they offer young bullocks upon thine Altar.\nRest eternal grant unto them, O Lord.\nAnd let light perpetual shine upon them."
        },
        {
          "kind": "rubric",
          "text": "The Antiphon is repeated:"
        },
        {
          "kind": "text",
          "text": "The bones which thou hast broken shall rejoice in the Lord."
        },
        {
          "kind": "rubric",
          "text": "Antiphon:"
        },
        {
          "kind": "text",
          "text": "Thou, O Lord, that hearest the prayer, unto thee shall all flesh come."
        },
        {
          "kind": "heading",
          "text": "PSALM 65 Te decet hymnus"
        },
        {
          "kind": "verse",
          "text": "THOU O God art praised in Sion; and unto thee shall the vow be performed in Jerusalem.\n2. Thou that hearest the prayer, unto thee shall all flesh come.\n3. My misdeeds prevail against me: O be thou merciful unto our sins.\n4. Blessed is the man whom thou choosest and receivest unto thee: he shall dwell in thy court, and shall be satisfied with the pleasures of thy house, even of thy holy temple.\n5. Thou shalt show us wonderful things in thy righteousness, O God of our salvation; thou that art the hope of all the ends of the earth, and of them that remain in the broad sea.\n6. Who in his strength setteth fast the mountains, and is girded about with power.\n7. Who stilleth the raging of the sea, and the noise of his waves and the madness of the peoples.\n8. They also that dwell in the uttermost part of the earth shall be afraid at thy tokens, thou that makest the out-goings of the morning and evening to praise thee.\n9. Thou visitest the earth and blessest it; thou makest it very plenteous.\n10. The river of God is full of water: thou preparest their corn, for so thou providest for the earth.\n11. Thou waterest her furrows; thou sendest rain into the little valleys thereof; thou makest it soft with the drops of rain, and blessest the increase of it.\n12. Thou crownest the year with thy goodness; and thy clouds drop fatness.\n13. They shall drop upon the dwellings of the wilderness; and the little hills rejoice on ev’ry side.\n14. The folds shall be full of sheep; the valleys also shall stand so thick with corn, that they shall laugh and sing.\nRest eternal grant unto them, O Lord.\nAnd let light perpetual shine upon them."
        },
        {
          "kind": "rubric",
          "text": "The antiphon is repeated:"
        },
        {
          "kind": "text",
          "text": "Thou, O Lord, that hearest the prayer, unto thee shall all flesh come."
        },
        {
          "kind": "rubric",
          "text": "Antiphon:"
        },
        {
          "kind": "text",
          "text": "Thy right hand hath upholden me, O Lord."
        },
        {
          "kind": "heading",
          "text": "PSALM 63 Deus, Deus meus"
        },
        {
          "kind": "verse",
          "text": "O GOD, thou art my God; early will I seek thee.\n2. My soul thirsteth for thee, my flesh also longeth after thee, in a barren and dry land where no water is.\n3. Thus have I looked for thee in the sanctuary, that I might behold thy power and glory.\n4. For thy loving-kindness is better than the life itself: my lips shall praise thee.\n5. As long as I live will I magnify thee in this manner, and lift up my hands in thy Name.\n6. My soul shall be satisfied, even as it were with marrow and fatness, when my mouth praiseth thee with joyful lips.\n7. Have I not remembered thee in my bed, and thought upon thee when I was waking?\n8. Because thou hast been my helper; therefore under the shadow of thy wings will I rejoice.\n9. My soul hangeth upon thee; thy right hand hath up-holden me.\n10. These also that seek the hurt of my soul, they shall go under the earth.\n11. Let them fall upon the edge of the sword, that they may be a portion for foxes.\n12. But the King shall rejoice in God; all they also that swear by him shall be commended; for the mouth of them that speak lies shall be stopped.\nRest eternal grant unto them, O Lord.\nAnd let light perpetual shine upon them."
        },
        {
          "kind": "rubric",
          "text": "The antiphon is repeated:"
        },
        {
          "kind": "text",
          "text": "Thy right hand hath upholden me, O Lord."
        },
        {
          "kind": "rubric",
          "text": "Antiphon:"
        },
        {
          "kind": "text",
          "text": "From the gate of hell, deliver my soul, O Lord."
        },
        {
          "kind": "heading",
          "text": "SONG OF HEZEKIAH (Isaiah 38:10-20) Ego dixi"
        },
        {
          "kind": "verse",
          "text": "I SAID in the cutting off of my days, I shall go to the gates of the grave:\n2. I am deprived of the residue of my years: I said, I shall not see the LORD, even the LORD, in the land of the living:\n3. I shall behold man no more with the inhabitants of the world.\n4. Mine age is departed, and is removed from me as a shepherd’s tent:\n5. I have cut off like a weaver my life: he will cut me off with pining sickness:\n6. From day even to night wilt thou make an end of me.\n7. I reckoned till morning, that, as a lion, so will he break all my bones: from day even to night wilt thou make an end of me.\n8. Like a crane or a swallow, so did I chatter: I did mourn as a dove:\n9. Mine eyes fail with looking upward: O LORD, I am oppressed; undertake for me.\n10. What shall I say? he hath both spoken unto me, and himself hath done it: I shall go softly all my years in the bitterness of my soul.\n11. O Lord, by these things men live, and in all these things is the life of my spirit: so wilt thou recover me, and make me to live.\n12. Behold, for peace I had great bitterness: but thou hast in love to my soul delivered it from the pit of corruption: for thou hast cast all my sins behind thy back.\n13. For the grave cannot praise thee, death cannot celebrate thee: they that go down into the pit cannot hope for thy truth.\n14. The living, the living, he shall praise thee, as I do this day: the father to the children shall make known thy truth.\n15. The LORD was ready to save me: therefore we will sing my songs to the stringed instruments all the days of our life in the house of the LORD.\nRest eternal grant unto them, O Lord.\nAnd let light perpetual shine upon them."
        },
        {
          "kind": "rubric",
          "text": "The antiphon is repeated:"
        },
        {
          "kind": "text",
          "text": "From the gate of hell, deliver my soul, O Lord."
        },
        {
          "kind": "rubric",
          "text": "Antiphon:"
        },
        {
          "kind": "text",
          "text": "Let everything that hath breath praise the Lord."
        },
        {
          "kind": "heading",
          "text": "PSALM 150 Laudate Dominum"
        },
        {
          "kind": "verse",
          "text": "O PRAISE God in his sanctuary: praise him in the firmament of his power.\n2. Praise him in his noble acts: praise him according to his excellent greatness.\n3. Praise him in the sound of the trumpet: praise him upon the lute and harp.\n4. Praise him in the timbrels and dances: praise him upon the strings and pipe.\n5. Praise him upon the well-tuned cymbals: praise him upon the loud cymbals.\n6. Let everything that hath breath praise the Lord.\nRest eternal grant unto them, O Lord.\nAnd let light perpetual shine upon them."
        },
        {
          "kind": "rubric",
          "text": "The antiphon is repeated:"
        },
        {
          "kind": "text",
          "text": "Let everything that hath breath praise the Lord."
        },
        {
          "kind": "verse",
          "text": "V. I heard a voice from heaven saying unto me.\nR. Blessed are the dead which die in the Lord."
        },
        {
          "kind": "text",
          "text": "I am the resurrection and the life, saith the Lord: he that believeth in me, though he were dead, yet, shall he live: and whosoever liveth and believeth in me shall never die."
        },
        {
          "kind": "heading",
          "text": "BENEDICTUS DOMINUS"
        },
        {
          "kind": "verse",
          "text": "✠ BLESSED be the Lord God of Israel, for he hath visited and redeemed his people;\nAND HATH raised up a mighty salvation for us in the house of his servant David,\nAS HE spake by the mouth of his holy prophets, which have been since the world began:\nTHAT WE should be saved from our enemies, and from the hand of all that hate us;\nTO PERform the mercy promised to our forefathers, and to remember his holy covenant;\nTO PERform the oath which he sware to our forefather Abraham, that he would give us,\nTHAT WE being delivered out of the hand of our enemies might serve him without fear,\nIN HOliness and righteousness before him, all the days of our life.\nAND THOU, child, shalt be called the prophet of the Highest, for thou shalt go before the face of the Lord to prepare his ways;\nTO GIVE knowledge of salvation unto his people for the remission of their sins,\nTHROUGH THE tender mercy of our God, whereby the dayspring from on high hath visited us;\nTO GIVE light to them that sit in darkness and in the shadow of death, and to guide our feet into the way of peace.\nRest eternal grant unto them, O Lord.\nAnd let light perpetual shine upon them."
        },
        {
          "kind": "rubric",
          "text": "The antiphon is repeated:"
        },
        {
          "kind": "text",
          "text": "I am the resurrection and the life, saith the Lord: he that believeth in me, though he were dead, yet, shall he live: and whosoever liveth and believeth in me shall never die."
        },
        {
          "kind": "rubric",
          "text": "Then shall be said:"
        },
        {
          "kind": "text",
          "text": "Our Father..."
        },
        {
          "kind": "rubric",
          "text": "And the prayer continues in silence as far as:"
        },
        {
          "kind": "verse",
          "text": "V. And lead us not into temptation.\nR. But deliver us from evil."
        },
        {
          "kind": "rubric",
          "text": "When Lauds is said at a time other than the day of death or burial, Psalm 130 (p. 106) is sung here without the Gloria Patri. It may be sung on one note. Then, at all times, follows:"
        },
        {
          "kind": "verse",
          "text": "V. From the gate of hell.\nR. Deliver his (her) soul, O Lord.\nV. May he (she) rest in peace.\nR. Amen.\nV. O Lord, hear my prayer.\nR. And let my cry come unto thee."
        },
        {
          "kind": "text",
          "text": "Let us pray: Absolve, O Lord, we beseech thee, the soul of thy servant (handmaid), N., that being dead to the world, he (she) may live to thee; and whatsoever through carnal frailness he (she) hath committed in his (her) earthly conversation, do thou by the pardon of thy most merciful goodness cleanse away. Through Jesus Christ, thy Son, our Lord, who with thee and the Holy Spirit liveth and reigneth, ever one God, world without end. Amen."
        },
        {
          "kind": "text",
          "text": "Absolve, we beseech thee, O Lord, the soul of thy servant (handmaid) N., from every bond of sin: that in the glory of the resurrection he (she) may be raised up amid thy Saints and elect unto newness of life. Through Christ our Lord. Amen."
        },
        {
          "kind": "text",
          "text": "O God, the giver of pardon and lover of man’s salvation: we beseech thee of thy mercy to grant; that the brethren, kinsfolk, and benefactors of our congregation who have passed out of this world, may at the intercession of blessed Mary ever Virgin and of all thy Saints attain unto the fellowship of eternal blessedness. Through Jesus Christ thy Son, our Lord, who with thee and the Holy Spirit liveth and reigneth, ever one God, world without end. Amen."
        },
        {
          "kind": "verse",
          "text": "V. Rest eternal grant unto them, O Lord.\nR. And let light perpetual shine upon them.\nV. May they rest in peace. R. Amen."
        }
      ]
    }
  },
  {
    "id": "ritual-prayers-for-the-departed",
    "title": "Prayers for the Departed",
    "when": "Any day you remember the dead, at home or at the grave.",
    "summary": "Psalm 130, Out of the deep, with the Lord's Prayer, versicles and a collect for all the faithful departed. The book adds that other prayers may follow. Collects for the day of death, for the third, seventh and thirtieth day, and for all the faithful departed are in the prayers for the departed.",
    "minutes": "5",
    "book": "orthodox-ritual-2016",
    "pages": "245-246",
    "westernOnly": true,
    "text": {
      "blocks": [
        {
          "kind": "heading",
          "text": "PSALM 130 De profundis"
        },
        {
          "kind": "verse",
          "text": "OUT OF the deep have I called unto thee, O Lord; Lord, hear my voice.\n2. O let thine ears consider well the voice of my complaint.\n3. If thou, Lord, wilt be extreme to mark what is done amiss, O Lord, who may abide it?\n4. For there is mercy with thee; therefore shalt thou be feared.\n5. I look for the Lord; my soul doth wait for him; in his word is my trust.\n6. My soul fleeth unto the Lord before the morning watch; I say, before the morning watch.\n7. O Israel, trust in the Lord; for with the Lord there is mercy, and with him is plenteous redemption.\n8. And he shall redeem Israel from all his sins.\nRest eternal: grant unto them, O Lord.\nAnd let light perpetual: shine upon them."
        },
        {
          "kind": "text",
          "text": "Our Father..."
        },
        {
          "kind": "verse",
          "text": "V. And lead us not into temptation.\nR. But deliver us from evil.\nV. From the gate of hell.\nR. Deliver their souls, O Lord.\nV. May they rest in peace.\nR. Amen.\nV. O Lord, hear my prayer.\nR. And let my cry come unto thee."
        },
        {
          "kind": "text",
          "text": "Let us pray: O God, the Creator and Redeemer of all the faithful: grant unto the souls of thy servants and handmaids the remission of all their sins: that through devout supplications they may obtain the pardon which they have alway desired: who livest and reignest, world without end. Amen."
        },
        {
          "kind": "rubric",
          "text": "Additional prayers may be added, as desired."
        }
      ]
    }
  }
];
