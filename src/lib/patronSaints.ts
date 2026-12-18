export type PatronNeed = {
  need: string;
  saints: string;
  search: string;
  note: string;
  prayer: string;
  keywords: string[];
  /** Where the prayer comes from, when it is not one written for this app. The saint's page names it. */
  source?: string;
};

export const patronNeeds: PatronNeed[] = [
  {
    need: "Lost things",
    saints: "Saint Phanourios",
    search: "Phanourios",
    note: "For finding what is lost and returning with gratitude.",
    keywords: ["lost", "missing", "keys", "wallet", "phone", "find", "forgetful"],
    prayer:
      "Holy Greatmartyr Phanourios, pray to God for me. Ask the Lord to reveal what is hidden if it is profitable for my salvation, and teach me to seek first the Kingdom of God. Amen.",
  },
  {
    need: "Anxiety and dark thoughts",
    saints: "Saints Porphyrios and Paisios",
    search: "Porphyrios Paisios",
    note: "For despondency and the need for peace.",
    keywords: ["anxiety", "anxious", "panic", "depression", "depressed", "sad", "despair", "despondency", "fear", "intrusive", "dark", "thoughts", "mental", "peace", "hopeless"],
    prayer:
      "Holy Elders Porphyrios and Paisios, pray to Christ our God for me. Ask Him to quiet my thoughts, guard me from despair, strengthen me to seek help, and fill my heart with repentance, hope, and the light of His mercy. Amen.",
  },
  {
    need: "Illness and healing",
    saints: "Saint Panteleimon",
    search: "Panteleimon",
    note: "For the sick and those who treat them.",
    keywords: ["illness", "sick", "sickness", "healing", "health", "medical", "doctor", "hospital", "surgery", "pain", "cancer", "injury"],
    prayer:
      "Holy Greatmartyr and Healer Panteleimon, pray to God for the sick and suffering. Ask Christ the Physician of souls and bodies to grant healing, patience, courage, and salvation according to His holy will. Amen.",
  },
  {
    need: "Protection on duty",
    saints: "Holy Archangel Michael",
    search: "Archangel Michael",
    note: "For courage and protection from danger.",
    keywords: ["protection", "protect", "danger", "duty", "police", "military", "fire", "first", "responder", "courage", "watchfulness", "unsafe", "threat"],
    prayer:
      "Holy Archangel Michael, commander of the bodiless hosts, defend us and pray to God for us. Guard us from fear, anger, pride, and every temptation that darkens the heart. Amen.",
  },
  {
    need: "Work and a home",
    saints: "Saint Xenia of Petersburg",
    search: "Xenia Petersburg",
    note: "For trusting God when work or housing is unsure.",
    keywords: ["work", "job", "employment", "career", "money", "finances", "rent", "housing", "home", "homeless", "provision", "bills", "debt"],
    prayer:
      "Blessed Xenia, fool-for-Christ and quick helper, pray to God for me. Ask the Lord to provide what is needful, to open a righteous path, and to make me generous, patient, and faithful in uncertainty. Amen.",
  },
  {
    need: "Travel and safe return",
    saints: "Saint Nicholas the Wonderworker",
    search: "Nicholas Wonderworker",
    note: "For travelers and families apart.",
    keywords: ["travel", "trip", "drive", "driving", "flight", "fly", "commute", "sail", "journey", "safe", "return", "road"],
    prayer:
      "Holy Father Nicholas, wonderworker and shepherd, pray to God for all who travel by land, sea, and air. Ask the Lord to guide, protect, and return us in peace. Amen.",
  },
  {
    need: "Study and wisdom",
    saints: "The Three Holy Hierarchs",
    search: "Three Holy Hierarchs",
    note: "For students and teachers.",
    keywords: ["study", "school", "exam", "test", "learning", "teacher", "student", "wisdom", "discernment", "memory", "focus", "college"],
    prayer:
      "Holy Basil the Great, Gregory the Theologian, and John Chrysostom, pray to God for me. Ask the Lord to grant humility, attention, memory, wisdom, and love for the truth. Amen.",
  },
  {
    need: "Anger and strong passions",
    saints: "Saint Moses the Black",
    search: "Moses the Black",
    note: "For strong passions and repentance after a fall.",
    keywords: ["anger", "angry", "rage", "resentment", "violence", "violent", "lust", "addiction", "passion", "temptation", "repentance", "fall"],
    prayer:
      "Venerable Moses, who rose from violence to holiness by repentance, pray to God for me. Ask Christ to break the power of anger and passion, give me tears of repentance, and teach me mercy. Amen.",
  },
  {
    need: "Family and children",
    saints: "Saints Joachim and Anna",
    search: "Joachim Anna",
    note: "For marriages and homes under strain.",
    keywords: ["family", "marriage", "spouse", "children", "child", "parents", "parenting", "infertility", "home", "household", "pregnancy", "strain"],
    prayer:
      "Holy and righteous Joachim and Anna, grandparents of Christ according to the flesh, pray to God for our homes. Ask Him to bless parents and children, heal wounds, and teach us patience and love. Amen.",
  },
  {
    need: "Grief and loneliness",
    saints: "Saint Xenia of Petersburg",
    search: "Xenia Petersburg",
    note: "For widows and the lonely.",
    keywords: ["grief", "grieving", "loss", "death", "widow", "widowhood", "lonely", "loneliness", "alone", "abandoned", "abandonment", "sorrow"],
    prayer:
      "Blessed Xenia, you bore grief with holy foolishness and love for Christ. Pray for me, that sorrow may not become despair, and that Christ would comfort, strengthen, and save me. Amen.",
  },
  {
    need: "Confession and repentance",
    saints: "Saint Mary of Egypt",
    search: "Mary of Egypt",
    note: "For returning to confession and starting again.",
    keywords: ["confession", "repentance", "repent", "shame", "chastity", "purity", "start", "again", "return", "sin", "forgiveness"],
    prayer:
      "Venerable Mother Mary of Egypt, pray to God for me. Ask the Lord to grant me true repentance, courage to confess, freedom from shame, and the strength to rise again. Amen.",
  },
  {
    need: "Before building or creating",
    saints: "Saint Joseph the Betrothed",
    search: "Joseph Betrothed",
    note: "For honest work that serves others.",
    keywords: ["build", "building", "create", "creating", "craft", "project", "discipline", "labor", "hands", "maker", "construction", "carpentry"],
    prayer:
      "Holy and righteous Joseph, guardian of the Theotokos and the Christ Child, pray to God for me. Ask the Lord to bless the work of my hands, keep me humble, and make my labor useful and pure. Amen.",
  },
  {
    need: "Cancer and long treatments",
    saints: "Saint Nektarios of Aegina",
    search: "Nektarios Aegina",
    note: "For long illness and patient endurance.",
    keywords: ["cancer", "tumor", "chemo", "radiation", "treatment", "chronic", "illness", "endurance", "hospital", "diagnosis"],
    prayer:
      "Holy Hierarch Nektarios, pray to Christ for me. Ask the Lord to grant healing, patience, courage through treatment, and trust in His mercy and holy will. Amen.",
  },
  {
    need: "Surgery and medical decisions",
    saints: "Saint Luke the Surgeon of Crimea",
    search: "Luke Crimea Surgeon",
    note: "For surgeons and hard medical choices.",
    keywords: ["doctor", "surgeon", "surgery", "operation", "medical", "nurse", "diagnosis", "clinic", "decision", "medicine"],
    prayer:
      "Holy Hierarch Luke, physician and shepherd, pray to God for me. Ask Christ to guide the hands of those who treat the sick and to grant wisdom, healing, and peace. Amen.",
  },
  {
    need: "Joy and peace of heart",
    saints: "Saint Seraphim of Sarov",
    search: "Seraphim Sarov",
    note: "For peace of soul and acquiring the Holy Spirit.",
    keywords: ["joy", "peace", "warmth", "gentleness", "holy spirit", "sad", "cold", "heart", "hope", "calm"],
    prayer:
      "Venerable Father Seraphim, pray to God for me. Ask the Lord to warm my heart, grant peace, and teach me to greet each person with the joy of Christ. Amen.",
  },
  {
    need: "Humility and love for enemies",
    saints: "Saint Silouan the Athonite",
    search: "Silouan Athonite",
    note: "For freedom from pride and hope in despair.",
    keywords: ["humility", "humble", "enemies", "enemy", "pride", "despair", "hatred", "forgive", "forgiveness", "mercy"],
    prayer:
      "Venerable Silouan, pray to Christ for me. Ask Him to humble my heart, teach me to love my enemies, and keep my soul in hope and mercy. Amen.",
  },
  {
    need: "Courage and spiritual battle",
    saints: "Saint George the Greatmartyr",
    search: "George Greatmartyr",
    note: "For faithfulness under pressure.",
    keywords: ["courage", "bravery", "fear", "pressure", "battle", "persevere", "trial", "strength", "martyr", "stand"],
    prayer:
      "Holy Greatmartyr George, pray to God for me. Ask Christ to strengthen my faith, give courage in trial, and help me overcome fear with trust in Him. Amen.",
  },
  {
    need: "Protection from sudden danger",
    saints: "Saint Barbara the Greatmartyr",
    search: "Barbara Greatmartyr",
    note: "For readiness to meet Christ at any hour.",
    keywords: ["danger", "sudden", "storm", "protection", "emergency", "fear", "ready", "repentance", "accident", "death"],
    prayer:
      "Holy Greatmartyr Barbara, pray to God for me. Ask the Lord to protect me from sudden danger and to keep my heart ready through repentance and faith. Amen.",
  },
  {
    need: "Philosophy and difficult study",
    saints: "Saint Catherine of Alexandria",
    search: "Catherine Alexandria",
    note: "For clear thinking and defending the faith with humility.",
    keywords: ["learning", "student", "teacher", "philosophy", "study", "school", "college", "wisdom", "reason", "debate"],
    prayer:
      "Holy Greatmartyr Catherine, pray to Christ for me. Ask Him to enlighten my mind, purify my motives, and make all learning serve truth and humility. Amen.",
  },
  {
    need: "Speaking about Christ",
    saints: "Saint Photini the Samaritan Woman",
    search: "Photini Samaritan Woman",
    note: "For sharing Christ with courage.",
    keywords: ["evangelism", "speak", "conversation", "witness", "share", "christ", "truth", "repentance", "honest", "mission"],
    prayer:
      "Holy Martyr Photini, pray to God for me. Ask Christ to give me living water, honest repentance, and courage to speak of Him with love. Amen.",
  },
  {
    need: "Music and chanting",
    saints: "Saint Romanos the Melodist",
    search: "Romanos Melodist",
    note: "For chanters and singers.",
    keywords: ["music", "chant", "sing", "singing", "voice", "writing", "words", "speech", "public", "creative"],
    prayer:
      "Venerable Romanos, sweet singer of the Church, pray to God for me. Ask the Lord to purify my words and make my voice serve prayer, truth, and love. Amen.",
  },
  {
    need: "Cooking and hospitality",
    saints: "Saint Euphrosynos the Cook",
    search: "Euphrosynos Cook",
    note: "For cooks and those who feed others.",
    keywords: ["cook", "cooking", "kitchen", "food", "meal", "hospitality", "serve", "service", "restaurant", "feed"],
    prayer:
      "Venerable Euphrosynos, humble servant of God, pray for me. Ask Christ to bless the work of my hands and make every meal an act of gratitude and love. Amen.",
  },
  {
    need: "Animals and creation",
    saints: "Saint Mamas of Caesarea",
    search: "Mamas Caesarea",
    note: "For animals and care for God's creation.",
    keywords: ["animal", "animals", "pet", "pets", "livestock", "creation", "nature", "gentle", "care", "farm"],
    prayer:
      "Holy Martyr Mamas, pray to God for me. Ask the Lord to teach me gentleness, gratitude, and faithful care for every creature entrusted to me. Amen.",
  },
  {
    need: "Gardens and practical work",
    saints: "Saint Tryphon the Martyr",
    search: "Tryphon Martyr",
    note: "For fields and crops.",
    keywords: ["garden", "gardening", "crop", "crops", "farm", "pests", "plants", "field", "labor", "harvest"],
    prayer:
      "Holy Martyr Tryphon, pray to God for me. Ask the Lord to bless the earth, the work of my hands, and all honest labor that feeds and serves others. Amen.",
  },
  {
    need: "Hospitality and caring for strangers",
    saints: "Saint Sampson the Hospitable",
    search: "Sampson Hospitable",
    note: "For mercy toward strangers and the sick.",
    keywords: ["hospitality", "guest", "stranger", "care", "caregiving", "mercy", "service", "sick", "shelter", "welcome"],
    prayer:
      "Venerable Sampson the Hospitable, pray to God for me. Ask Christ to make my home and heart open with wisdom, mercy, and love for the suffering. Amen.",
  },
  {
    need: "Missions and life far from home",
    saints: "Saint Herman of Alaska",
    search: "Herman Alaska",
    note: "For missionaries and the homesick.",
    keywords: ["mission", "missionary", "convert", "alaska", "home", "homesick", "remote", "witness", "parish", "lonely"],
    prayer:
      "Venerable Herman of Alaska, pray to God for me. Ask the Lord to keep me faithful, gentle, and steadfast wherever He has placed me. Amen.",
  },
  {
    need: "Finding a parish and Orthodox community",
    saints: "Saint Tikhon of Moscow",
    search: "Tikhon Moscow",
    note: "For parish life and finding a home in the Church.",
    keywords: ["parish", "church", "community", "orthodox", "convert", "bishop", "priest", "stability", "belong", "catechumen"],
    prayer:
      "Holy Patriarch Tikhon, pray to God for me. Ask Christ to guide me into faithful Church life, wise counsel, and peaceful communion with His people. Amen.",
  },
  {
    need: "Leadership and responsibility",
    saints: "Saint Alexander Nevsky",
    search: "Alexander Nevsky",
    note: "For leaders who serve without pride.",
    keywords: ["leader", "leadership", "responsibility", "command", "manage", "team", "courage", "restraint", "duty", "decision"],
    prayer:
      "Holy Right-Believing Alexander, pray to God for me. Ask the Lord to give me courage without pride, restraint under pressure, and a heart that serves. Amen.",
  },
  {
    need: "Marriage struggles and family healing",
    saints: "Saints Peter and Fevronia",
    search: "Peter Fevronia",
    note: "For reconciliation and patient love at home.",
    keywords: ["marriage", "husband", "wife", "spouse", "reconciliation", "family", "faithfulness", "love", "conflict", "healing"],
    prayer:
      "Holy Peter and Fevronia, pray to God for us. Ask Christ to heal wounds, strengthen faithfulness, and teach our home patience, forgiveness, and love. Amen.",
  },
  {
    need: "Children and young people",
    saints: "Saint Stylianos of Paphlagonia",
    search: "Stylianos Paphlagonia",
    note: "For the young and those who care for them.",
    keywords: ["children", "child", "infant", "baby", "young", "youth", "parent", "parents", "care", "family"],
    prayer:
      "Venerable Stylianos, pray to God for our children. Ask the Lord to guard them, heal them, and make our homes places of patience, safety, and faith. Amen.",
  },
  {
    need: "Pregnancy and childbirth",
    saints: "Saint Eleutherios the Hieromartyr",
    search: "Eleutherios Hieromartyr",
    note: "For mothers and safe delivery.",
    keywords: ["pregnancy", "pregnant", "birth", "childbirth", "delivery", "mother", "infant", "baby", "labor", "safe"],
    prayer:
      "Holy Hieromartyr Eleutherios, pray to God for mothers and children. Ask Christ to grant protection, safe delivery, healing, and peace according to His will. Amen.",
  },
  {
    need: "Addiction recovery and sobriety",
    saints: "Saint Boniface of Tarsus",
    search: "Boniface Tarsus",
    note: "For sobriety and freedom from destructive habits.",
    keywords: ["addiction", "sobriety", "alcohol", "drugs", "recovery", "habit", "compulsion", "repentance", "freedom", "relapse"],
    prayer:
      "Holy Martyr Boniface, pray to God for me. Ask Christ to free me from destructive habits, strengthen me in sobriety, and lead me to repentance and help. Amen.",
  },
  {
    need: "Unpaid bills and urgent needs",
    saints: "Saint Spyridon of Trimythous",
    search: "Spyridon Trimythous",
    note: "For debt and urgent material needs.",
    keywords: ["bills", "debt", "money", "urgent", "need", "rent", "provision", "financial", "poor", "help"],
    prayer:
      "Holy Hierarch Spyridon, quick helper, pray to God for me. Ask the Lord to provide what is needful and to teach me gratitude, generosity, and trust. Amen.",
  },
  {
    need: "Soldiers and courage under threat",
    saints: "Saint Demetrios of Thessalonica",
    search: "Demetrios Thessalonica",
    note: "For soldiers and defenders in danger.",
    keywords: ["soldier", "military", "courage", "threat", "danger", "defense", "battle", "endurance", "service", "protector"],
    prayer:
      "Holy Greatmartyr Demetrios, pray to God for me. Ask Christ to give courage without hatred, discipline without pride, and faithfulness in every danger. Amen.",
  },
  {
    need: "Temptation and purity of heart",
    saints: "Saint Theodore the Recruit",
    search: "Theodore Recruit Tyro",
    note: "For purity and refusing compromise.",
    keywords: ["temptation", "purity", "compromise", "courage", "pressure", "trial", "clean", "heart", "faithful", "refuse"],
    prayer:
      "Holy Martyr Theodore, pray to God for me. Ask the Lord to strengthen my will, purify my heart, and help me refuse what harms my soul. Amen.",
  },
  {
    need: "Safe travel and carrying heavy burdens",
    saints: "Saint Christopher the Martyr",
    search: "Christopher Martyr",
    note: "For drivers and protection on the road.",
    keywords: ["travel", "driver", "road", "burden", "responsibility", "safe", "journey", "commute", "carry", "protection"],
    prayer:
      "Holy Martyr Christopher, pray to God for me. Ask Christ to guard my path, lighten my burdens, and bring me safely where I must go. Amen.",
  },
  {
    need: "Fear and spiritual oppression",
    saints: "Saint Marina the Greatmartyr",
    search: "Marina Greatmartyr",
    note: "For nightmares and courage against darkness.",
    keywords: ["fear", "nightmare", "darkness", "oppression", "spiritual", "demons", "courage", "sleep", "terror", "struggle"],
    prayer:
      "Holy Greatmartyr Marina, pray to Christ for me. Ask Him to drive away fear, guard my sleep, and strengthen me against every darkness. Amen.",
  },
  {
    need: "Eye trouble and clarity",
    saints: "Saint Paraskeva",
    search: "Paraskeva",
    note: "For eye ailments and steadfast faith.",
    keywords: ["eyes", "vision", "sight", "clarity", "women", "healing", "ailment", "focus", "faith", "steadfast"],
    prayer:
      "Holy Martyr Paraskeva, pray to God for me. Ask Christ to grant healing, clear sight of His will, and steadfast love for Him. Amen.",
  },
  {
    need: "Epidemics and public sickness",
    saints: "Saint Haralambos the Hieromartyr",
    search: "Haralambos Hieromartyr",
    note: "For epidemics and protection of the vulnerable.",
    keywords: ["epidemic", "plague", "sickness", "public", "illness", "vulnerable", "community", "infection", "protection", "health"],
    prayer:
      "Holy Hieromartyr Haralambos, pray to God for us. Ask Christ to protect the sick and vulnerable and to grant mercy, healing, and peace. Amen.",
  },
  {
    need: "Throat and breathing trouble",
    saints: "Saint Blaise of Sebaste",
    search: "Blaise Sebaste",
    note: "For the voice and the breath.",
    keywords: ["throat", "voice", "breathing", "cough", "air", "speech", "illness", "pain", "calm", "healing"],
    prayer:
      "Holy Hieromartyr Blaise, pray to Christ for me. Ask Him to ease my suffering, guard my breath and voice, and grant healing according to His will. Amen.",
  },
  {
    need: "Breast illness and women suffering",
    saints: "Saint Agatha the Martyr",
    search: "Agatha Martyr",
    note: "For women in pain and courage under humiliation.",
    keywords: ["breast", "women", "pain", "illness", "cancer", "humiliation", "courage", "body", "healing", "suffering"],
    prayer:
      "Holy Martyr Agatha, pray to God for me. Ask Christ to heal suffering, restore dignity, and give courage to all who endure pain. Amen.",
  },
  {
    need: "Young children in danger",
    saints: "Saints Kyrikos and Julitta",
    search: "Kyrikos Julitta",
    note: "For mothers and children in danger.",
    keywords: ["children", "child", "mother", "danger", "family", "trial", "young", "protection", "faith", "martyr"],
    prayer:
      "Holy Kyrikos and Julitta, pray to God for our children. Ask Christ to protect them, strengthen families, and keep us faithful in trial. Amen.",
  },
  {
    need: "Physicians and free healing",
    saints: "Saints Cosmas and Damian",
    search: "Cosmas Damian Unmercenary",
    note: "For healing offered with compassion.",
    keywords: ["doctor", "nurse", "medicine", "healing", "free", "compassion", "clinic", "physician", "care", "unmercenary"],
    prayer:
      "Holy Unmercenary Physicians Cosmas and Damian, pray to God for me. Ask Christ to heal, guide caregivers, and make medicine an instrument of mercy. Amen.",
  },
  {
    need: "Hard diagnoses and hospital care",
    saints: "Saints Cyrus and John the Unmercenaries",
    search: "Cyrus John Unmercenary",
    note: "For serious illness and hospital care.",
    keywords: ["diagnosis", "hospital", "serious", "illness", "doctor", "care", "healing", "medicine", "pain", "patient"],
    prayer:
      "Holy Cyrus and John, pray to Christ for me. Ask Him to guide every diagnosis, comfort the sick, and grant healing of soul and body. Amen.",
  },
  {
    need: "Women in medicine and caregiving",
    saints: "Saint Hermione the Physician",
    search: "Hermione Physician",
    note: "For women who heal and care for others.",
    keywords: ["woman", "women", "physician", "nurse", "caregiver", "medicine", "healing", "ministry", "hospital", "service"],
    prayer:
      "Holy Hermione, physician of mercy, pray to God for me. Ask Christ to bless caregivers with wisdom, patience, and healing love. Amen.",
  },
  {
    need: "Disability and hidden suffering",
    saints: "Saint Matrona of Moscow",
    search: "Matrona Moscow",
    note: "For disability and hidden suffering.",
    keywords: ["disability", "disabled", "weakness", "chronic", "hidden", "suffering", "hope", "blind", "pain", "endurance"],
    prayer:
      "Blessed Matrona, pray to God for me. Ask Christ to strengthen me in hidden suffering and fill my weakness with hope and trust. Amen.",
  },
  {
    need: "Refugees and orphans",
    saints: "Saint John Maximovitch",
    search: "John Maximovitch Shanghai San Francisco",
    note: "For displaced families and tireless pastoral care.",
    keywords: ["refugee", "orphan", "displaced", "family", "children", "homeless", "pastoral", "travel", "care", "migration"],
    prayer:
      "Holy Hierarch John, pray to God for us. Ask Christ to shelter refugees, comfort orphans, and make us quick to serve those without a home. Amen.",
  },
  {
    need: "Forgiveness after betrayal",
    saints: "Saint Elizabeth the New Martyr",
    search: "Elizabeth New Martyr",
    note: "For forgiveness and healing after violence.",
    keywords: ["forgiveness", "betrayal", "violence", "mercy", "poor", "service", "healing", "widow", "wound", "compassion"],
    prayer:
      "Holy New Martyr Elizabeth, pray to Christ for me. Ask Him to heal wounds, teach forgiveness, and make my grief fruitful in mercy. Amen.",
  },
  {
    need: "Serving the poor and homeless",
    saints: "Saint Maria of Paris",
    search: "Maria Paris Skobtsova",
    note: "For serving Christ hidden in the neighbor.",
    keywords: ["poor", "homeless", "refugee", "prisoner", "service", "charity", "neighbor", "mercy", "shelter", "hunger"],
    prayer:
      "Saint Maria of Paris, pray to God for me. Ask Christ to open my eyes to Him in the poor and to give me courageous mercy. Amen.",
  },
  {
    need: "Returning to the Orthodox Church",
    saints: "Saint Alexis Toth",
    search: "Alexis Toth",
    note: "For converts and those coming back.",
    keywords: ["convert", "return", "orthodox", "church", "parish", "struggle", "endurance", "faith", "identity", "home"],
    prayer:
      "Holy Alexis, pray to God for me. Ask Christ to guide me home to His Church with humility, patience, and love. Amen.",
  },
  {
    need: "Languages and missionary learning",
    saints: "Saint Innocent of Alaska",
    search: "Innocent Alaska",
    note: "For patient work across cultures.",
    keywords: ["language", "mission", "missionary", "culture", "teaching", "learn", "translate", "alaska", "patience", "travel"],
    prayer:
      "Holy Innocent of Alaska, pray to God for me. Ask Christ to bless my learning, make my words clear, and teach me to serve every people with love. Amen.",
  },
  {
    need: "New beginnings in a foreign place",
    saints: "Saint Nicholas of Japan",
    search: "Nicholas Japan",
    note: "For new cultures and building trust.",
    keywords: ["foreign", "new", "culture", "language", "mission", "study", "patience", "trust", "japan", "beginning"],
    prayer:
      "Holy Nicholas of Japan, pray to God for me. Ask Christ to give patience, humility, and love as I learn and begin again. Amen.",
  },
  {
    need: "Parish unity and immigrant families",
    saints: "Saint Raphael of Brooklyn",
    search: "Raphael Brooklyn",
    note: "For immigrant families and parish unity.",
    keywords: ["parish", "unity", "immigrant", "family", "clergy", "stability", "community", "home", "america", "church"],
    prayer:
      "Holy Raphael of Brooklyn, pray to God for us. Ask Christ to unite our parish, strengthen families, and make His Church a home of peace. Amen.",
  },
  {
    need: "Serving the poor and the sick",
    saints: "Saint Basil the Great",
    search: "Basil Great",
    note: "For those who feed the hungry and care for the sick.",
    keywords: ["poor", "hungry", "charity", "almsgiving", "generosity", "sick", "care", "hospital", "bishop", "teacher"],
    // The saint's line in the prayer book, word for word (src/content/prayerBookTexts.ts, SAINT_PRAYERS "basil").
    prayer: "Holy Hierarch Basil, pray to God for us.",
    source: "the prayers to the saints in this app's prayer book",
  },
  {
    need: "Standing firm in Orthodox truth",
    saints: "Saint Athanasius the Great",
    search: "Athanasius Great",
    note: "For standing firm when isolated.",
    keywords: ["truth", "doctrine", "orthodox", "courage", "alone", "pressure", "persevere", "faith", "defend", "teaching"],
    prayer:
      "Holy Father Athanasius, pray to Christ for me. Ask Him to make me steadfast in truth, humble in speech, and faithful under pressure. Amen.",
  },
  {
    need: "Truth under pressure",
    saints: "Saint Maximus the Confessor",
    search: "Maximus Confessor",
    note: "For suffering for conscience.",
    keywords: ["truth", "pressure", "discernment", "conscience", "endurance", "theology", "confession", "suffer", "speak", "faith"],
    prayer:
      "Holy Maximus, pray to God for me. Ask Christ to give me discernment, courage, and humility when truth is costly. Amen.",
  },
  {
    need: "Discernment and guarding the faith",
    saints: "Saint Mark of Ephesus",
    search: "Mark Ephesus",
    note: "For discernment and resisting compromise.",
    keywords: ["discernment", "faith", "unity", "truth", "compromise", "church", "orthodox", "decision", "courage", "teaching"],
    prayer:
      "Holy Mark of Ephesus, pray to God for me. Ask Christ to grant discernment, love for truth, and peace without false compromise. Amen.",
  },
  {
    need: "Quick help in trouble",
    saints: "Saint Basil of Ostrog",
    search: "Basil Ostrog",
    note: "For urgent help and hope during trouble.",
    keywords: ["urgent", "help", "trouble", "healing", "family", "need", "quick", "hope", "illness", "protection"],
    prayer:
      "Holy Basil of Ostrog, pray to God for me. Ask the Lord to help quickly, heal what is wounded, and keep my heart in hope. Amen.",
  },
  {
    need: "Schools and Church foundations",
    saints: "Saint Sava of Serbia",
    search: "Sava Serbia",
    note: "For schools and national healing.",
    keywords: ["school", "church", "nation", "leadership", "foundation", "education", "serbia", "unity", "bishop", "peace"],
    prayer:
      "Holy Sava, pray to God for us. Ask Christ to bless our schools, churches, and homes with wisdom, peace, and holy foundations. Amen.",
  },
  {
    need: "Fathers and family responsibility",
    saints: "Saint Simeon the Myrrh-streaming",
    search: "Simeon Myrrh-streaming Serbia",
    note: "For fathers and peaceful leadership at home.",
    keywords: ["father", "dad", "family", "responsibility", "leadership", "repentance", "home", "peace", "parent", "husband"],
    prayer:
      "Holy Simeon, pray to God for me. Ask Christ to make me repentant, peaceful, and faithful in every responsibility given to me. Amen.",
  },
  {
    need: "Abuse survivors and wounded families",
    saints: "Saint Olga of Alaska",
    search: "Olga Alaska",
    note: "For abuse survivors and families carrying trauma.",
    keywords: ["abuse", "survivor", "trauma", "women", "family", "wound", "healing", "gentle", "pain", "safety"],
    prayer:
      "Blessed Olga, pray to God for the wounded. Ask Christ to protect the vulnerable, heal trauma, and surround every sufferer with mercy and safety. Amen.",
  },
  {
    need: "Repentance for leaders",
    saints: "Saint Olga Equal-to-the-Apostles",
    search: "Olga Equal-to-the-Apostles",
    note: "For rulers and wise influence.",
    keywords: ["leader", "ruler", "repentance", "conversion", "influence", "wisdom", "nation", "family", "decision", "authority"],
    prayer:
      "Holy Olga, pray to God for me. Ask Christ to turn my heart toward repentance and make every influence I have serve His mercy. Amen.",
  },
  {
    need: "Family conversion and shared faith",
    saints: "Saint Vladimir Equal-to-the-Apostles",
    search: "Vladimir Equal-to-the-Apostles",
    note: "For bringing faith to a household.",
    keywords: ["conversion", "family", "faith", "leader", "household", "light", "baptism", "nation", "change", "repentance"],
    prayer:
      "Holy Vladimir, pray to God for us. Ask Christ to illumine our homes, turn hearts toward Him, and make our families faithful. Amen.",
  },
  {
    need: "Writing and repentance",
    saints: "Saint Kassiani the Hymnographer",
    search: "Kassiani Hymnographer",
    note: "For writers and truthful beauty.",
    keywords: ["writing", "writer", "creative", "hymn", "music", "repentance", "beauty", "women", "poetry", "art"],
    prayer:
      "Holy Kassiani, pray to God for me. Ask Christ to purify my creativity, deepen repentance, and make beauty serve truth. Amen.",
  },
  {
    need: "Grief and hope in the Resurrection",
    saints: "Saint Mary Magdalene",
    search: "Mary Magdalene",
    note: "For grief and hope in the Resurrection.",
    keywords: ["grief", "resurrection", "hope", "mourning", "love", "witness", "news", "sadness", "tomb", "joy"],
    prayer:
      "Holy Mary Magdalene, pray to Christ for me. Ask Him to meet me in grief and fill my heart with the hope of His Resurrection. Amen.",
  },
  {
    need: "Chronic pain and courage to ask",
    saints: "Saint Veronica",
    search: "Veronica Hemorrhissa",
    note: "For hidden illness and courage to reach toward Christ.",
    keywords: ["bleeding", "chronic", "pain", "hidden", "illness", "shame", "courage", "healing", "touch", "faith"],
    prayer:
      "Holy Veronica, pray to God for me. Ask Christ to heal what is hidden, remove shame, and give me courage to reach for His mercy. Amen.",
  },
  {
    need: "Seeing Christ clearly",
    saints: "Saint Longinus the Centurion",
    search: "Longinus Centurion",
    note: "For recognizing Christ in suffering.",
    keywords: ["soldier", "repentance", "sight", "see", "christ", "cross", "suffering", "truth", "courage", "witness"],
    prayer:
      "Holy Longinus, pray to God for me. Ask Christ to open my eyes, turn my heart to repentance, and help me confess Him with courage. Amen.",
  },
  {
    need: "Last-minute repentance",
    saints: "Saint Dismas the Wise Thief",
    search: "Dismas Wise Thief",
    note: "For mercy after wasted years.",
    keywords: ["repentance", "death", "dying", "mercy", "sinner", "last", "hope", "thief", "forgiveness", "paradise"],
    prayer:
      "Holy Dismas, pray to Christ for me. Ask Him to remember me in His Kingdom and grant repentance, mercy, and hope. Amen.",
  },
  {
    need: "Grief and burial",
    saints: "Saint Joseph of Arimathea",
    search: "Joseph Arimathea",
    note: "For funerals and serving Christ when afraid.",
    keywords: ["grief", "funeral", "burial", "death", "courage", "quiet", "fear", "service", "loss", "mourning"],
    prayer:
      "Holy Joseph of Arimathea, pray to God for me. Ask Christ to give quiet courage, reverence in grief, and hope in His victory over death. Amen.",
  },
  {
    need: "Questions and secret seeking",
    saints: "Saint Nicodemus",
    search: "Nicodemus",
    note: "For seekers and growing courage in faith.",
    keywords: ["questions", "doubt", "seeker", "fear", "night", "faith", "courage", "learn", "hidden", "belief"],
    prayer:
      "Holy Nicodemus, pray to God for me. Ask Christ to meet me in my questions and lead me from fear into faithful courage. Amen.",
  },
  {
    need: "Death and friendship",
    saints: "Saint Lazarus the Four-Days-Dead",
    search: "Lazarus Four-Days-Dead",
    note: "For hope in Christ who raises the dead.",
    keywords: ["death", "grief", "friend", "friendship", "resurrection", "hope", "mourning", "sick", "family", "loss"],
    prayer:
      "Holy Lazarus, friend of Christ, pray for me. Ask the Lord to comfort grief and awaken hope in the One who raises the dead. Amen.",
  },
  {
    need: "Hospitality and anxious busyness",
    saints: "Saints Martha and Mary of Bethany",
    search: "Martha Mary Bethany",
    note: "For balancing service with prayer.",
    keywords: ["hospitality", "busy", "anxiety", "service", "prayer", "listen", "home", "balance", "work", "guest"],
    prayer:
      "Holy Martha and Mary, pray to God for me. Ask Christ to bless my service and teach my heart to listen, rest, and love. Amen.",
  },
  {
    need: "New vocations and first steps",
    saints: "Saint Andrew the First-Called",
    search: "Andrew First-Called",
    note: "For bringing others to Christ.",
    keywords: ["beginning", "vocation", "calling", "first", "start", "faith", "invite", "disciple", "decision", "path"],
    prayer:
      "Holy Apostle Andrew, pray to God for me. Ask Christ to guide my first steps and make me quick to follow and invite others to Him. Amen.",
  },
  {
    need: "Failure and returning after denial",
    saints: "Saint Peter the Apostle",
    search: "Peter Apostle",
    note: "For returning to Christ after failure.",
    keywords: ["failure", "denial", "repentance", "return", "leader", "courage", "wept", "forgiveness", "start", "again"],
    prayer:
      "Holy Apostle Peter, pray to Christ for me. Ask Him to lift me after failure, restore my love, and make me faithful again. Amen.",
  },
  {
    need: "Endurance in mission and hardship",
    saints: "Saint Paul the Apostle",
    search: "Paul Apostle",
    note: "For zeal transformed by grace.",
    keywords: ["mission", "endurance", "hardship", "preach", "zeal", "grace", "travel", "work", "suffering", "apostle"],
    prayer:
      "Holy Apostle Paul, pray to God for me. Ask Christ to transform my zeal, strengthen me in hardship, and make my life serve the Gospel. Amen.",
  },
  {
    need: "Doubt and honest faith",
    saints: "Saint Thomas the Apostle",
    search: "Thomas Apostle",
    note: "For honest questions and meeting the risen Christ.",
    keywords: ["doubt", "question", "faith", "honest", "belief", "resurrection", "proof", "uncertain", "trust", "apostle"],
    prayer:
      "Holy Apostle Thomas, pray to Christ for me. Ask Him to meet me in doubt and lead me to confess Him with love and trust. Amen.",
  },
  {
    need: "Money and changing direction",
    saints: "Saint Matthew the Apostle",
    search: "Matthew Apostle Evangelist",
    note: "For work with money and leaving an old life behind.",
    keywords: ["money", "tax", "taxes", "numbers", "accounting", "repentance", "career", "change", "work", "old"],
    prayer:
      "Holy Apostle Matthew, pray to God for me. Ask Christ to free me from greed, bless honest work, and help me follow Him without delay. Amen.",
  },
  {
    need: "Artists and physicians",
    saints: "Saint Luke the Evangelist",
    search: "Luke Evangelist",
    note: "For iconographers and doctors.",
    keywords: ["artist", "icon", "writer", "doctor", "physician", "gospel", "mercy", "story", "paint", "creative"],
    prayer:
      "Holy Apostle and Evangelist Luke, pray to God for me. Ask Christ to bless my hands, words, and work with healing truth. Amen.",
  },
  {
    need: "Writing clearly and finishing work",
    saints: "Saint Mark the Evangelist",
    search: "Mark Evangelist",
    note: "For writers with a deadline.",
    keywords: ["writing", "deadline", "clarity", "finish", "gospel", "simple", "writer", "work", "focus", "message"],
    prayer:
      "Holy Evangelist Mark, pray to God for me. Ask Christ to give clarity, focus, and words that serve truth. Amen.",
  },
  {
    need: "Repentance and courage to tell the truth",
    saints: "Saint John the Forerunner",
    search: "John Forerunner Baptist",
    note: "For repentance and courage to tell the truth.",
    keywords: ["repentance", "repent", "truth", "courage", "conscience", "honesty", "baptism", "fasting", "desert", "prophet"],
    // Copied word for word from the parish booklet; the page names it.
    prayer:
      "O Saint John the Baptist, preacher of repentance and Baptizer of Christ, despise us not who repent, but, together with the angelic host of heaven, pray to the Master, our Lord Jesus Christ, for us unworthy ones. Pray for us in our despondency, weakness, and sorrow, for we have fallen into many troubles and we are weighed down by the stormy thoughts of our minds. We have become dens of evil works, having no end to our sinful habits—our mind is nailed to worldly things. What we will do, we do not know. Nor do we know to whom we will flee, so that our souls might be saved, except to you, Saint John the Baptist, whom we know to be greater than any that are born before the Lord, except for the Theotokos, the Virgin Mother of God. For you, holy John, were found worthy to touch the head of Christ the King, “The Lamb of God Who takes away the sin of the world.” Therefore, pray for us before the Lord—pray that at least from this moment, the eleventh hour, we may bear the good burden and receive our reward among the last. Yes, Baptizer of Christ, revered Forerunner, last of the Prophets, first of the Martyrs, mentor of ascetics and those who fast, guide of those who flee to the desert, teacher of purity and close friend of Christ, we pray to you and we flee to you for refuge. Cast us not away from your protection, but rather raise us up who are fallen into many sins. Renew our spirit through repentance, as it were a second baptism washing away sin. Preach penitence to the cleansing of our evil deeds. Wash us, who are stained with sin and help us to enter that place where nothing impure may enter—the Kingdom of Heaven. Intercede for us before the throne of God, and show us how to give glory to the Father and to the Son and to the Holy Spirit, always, now and ever and unto ages of ages. Amen.",
    source: "A Book of Prayers, Sts. Cyril and Methodius Orthodox Church, Terryville, Connecticut, 2014, used with permission",
  },
  {
    need: "Love and spiritual friendship",
    saints: "Saint John the Theologian",
    search: "John Theologian Apostle",
    note: "For abiding near Christ.",
    keywords: ["love", "purity", "friendship", "theology", "heart", "beloved", "prayer", "truth", "family", "church"],
    prayer:
      "Holy Apostle John, pray to Christ for me. Ask Him to purify my heart and teach me to abide in His love. Amen.",
  },
  {
    need: "Family conflict and Church leadership",
    saints: "Saint James the Brother of the Lord",
    search: "James Brother of the Lord",
    note: "For family strain and wisdom in the Church.",
    keywords: ["family", "conflict", "leadership", "justice", "wisdom", "church", "prayer", "brother", "community", "decision"],
    prayer:
      "Holy Apostle James, pray to God for me. Ask Christ to grant wisdom, justice, and peace in family and Church life. Amen.",
  },
  {
    need: "Service under criticism",
    saints: "Saint Stephen the Protomartyr",
    search: "Stephen Protomartyr",
    note: "For deacons and bearing false accusation.",
    keywords: ["service", "deacon", "criticism", "accusation", "forgiveness", "courage", "martyr", "serve", "enemy", "witness"],
    prayer:
      "Holy Protomartyr Stephen, pray to Christ for me. Ask Him to make me faithful in service and forgiving toward those who wound me. Amen.",
  },
  {
    need: "Generosity with possessions",
    saints: "Saint Laurence the Archdeacon",
    search: "Laurence Archdeacon",
    note: "For serving Christ in the poor.",
    keywords: ["charity", "generosity", "money", "poor", "stewardship", "possessions", "service", "giving", "deacon", "wealth"],
    prayer:
      "Holy Laurence, pray to God for me. Ask Christ to make me generous, wise with possessions, and quick to serve Him in the poor. Amen.",
  },
  {
    need: "Facing suffering with courage",
    saints: "Saint Ignatius of Antioch",
    search: "Ignatius Antioch",
    note: "For courage before suffering and love for the Eucharist.",
    keywords: ["suffering", "courage", "eucharist", "church", "unity", "martyr", "fear", "trial", "bishop", "endurance"],
    prayer:
      "Holy Ignatius, pray to God for me. Ask Christ to unite me to His Church and make me brave in suffering. Amen.",
  },
  {
    need: "Old age and steadfast endurance",
    saints: "Saint Polycarp of Smyrna",
    search: "Polycarp Smyrna",
    note: "For old age and lifelong faithfulness.",
    keywords: ["old", "elder", "age", "memory", "courage", "lifelong", "faithful", "endurance", "martyr", "steadfast"],
    prayer:
      "Holy Polycarp, pray to Christ for me. Ask Him to keep me faithful through every season and courageous to the end. Amen.",
  },
  {
    need: "Peace and Church unity",
    saints: "Saint Irenaeus of Lyons",
    search: "Irenaeus Lyons",
    note: "For healing divisions.",
    keywords: ["peace", "unity", "church", "division", "teaching", "healing", "conflict", "truth", "bishop", "community"],
    prayer:
      "Holy Irenaeus, pray to God for us. Ask Christ to heal divisions, guard true teaching, and grant peace to His Church. Amen.",
  },
  {
    need: "Exile and prisoners",
    saints: "Saint Clement of Rome",
    search: "Clement Rome",
    note: "For prisoners and hope far from home.",
    keywords: ["prison", "prisoner", "exile", "labor", "perseverance", "hope", "far", "home", "captivity", "work"],
    prayer:
      "Holy Clement, pray to God for prisoners and exiles. Ask Christ to give perseverance, hope, and living water in dry places. Amen.",
  },
  {
    need: "Music and faithful joy",
    saints: "Saint Cecilia of Rome",
    search: "Cecilia Rome",
    note: "For musicians and singers.",
    keywords: ["music", "song", "singer", "musician", "heart", "purity", "joy", "voice", "chant", "art"],
    prayer:
      "Holy Cecilia, pray to God for me. Ask Christ to make my heart sing with purity, courage, and faithful joy. Amen.",
  },
  {
    need: "Family life and hidden charity",
    saints: "Saint Juliana of Lazarevo",
    search: "Juliana Lazarevo",
    note: "For mothers and holiness in ordinary family life.",
    keywords: ["mother", "family", "household", "charity", "ordinary", "home", "generosity", "burden", "children", "work"],
    prayer:
      "Holy Juliana, pray to God for me. Ask Christ to make ordinary work holy and fill my home with patient charity. Amen.",
  },
  {
    need: "Protecting a city and community",
    saints: "Saint Genevieve of Paris",
    search: "Genevieve Paris",
    note: "For a city in danger.",
    keywords: ["city", "community", "danger", "protection", "civic", "prayer", "steadfast", "home", "neighbors", "peace"],
    prayer:
      "Holy Genevieve, pray to God for our community. Ask Christ to protect our city, calm fear, and make us steadfast in prayer. Amen.",
  },
  {
    need: "Generosity and daily work",
    saints: "Saint Brigid of Kildare",
    search: "Brigid Kildare",
    note: "For farm work and care for the poor.",
    keywords: ["hospitality", "generosity", "farm", "work", "poor", "creativity", "ireland", "home", "food", "service"],
    prayer:
      "Holy Brigid, pray to God for me. Ask Christ to make my work generous, my table hospitable, and my heart open to the poor. Amen.",
  },
  {
    need: "Solitude and quiet prayer",
    saints: "Saint Cuthbert of Lindisfarne",
    search: "Cuthbert Lindisfarne",
    note: "For quiet prayer away from noise.",
    keywords: ["solitude", "nature", "quiet", "prayer", "noise", "pastoral", "island", "rest", "creation", "peace"],
    prayer:
      "Holy Cuthbert, pray to God for me. Ask Christ to quiet my heart, deepen prayer, and teach me reverence for His creation. Amen.",
  },
  {
    need: "Mission and overcoming fear",
    saints: "Saint Patrick of Ireland",
    search: "Patrick Ireland",
    note: "For courage after captivity and forgiving enemies.",
    keywords: ["mission", "fear", "captivity", "forgiveness", "enemy", "ireland", "teaching", "courage", "faith", "evangelism"],
    prayer:
      "Holy Patrick, pray to God for me. Ask Christ to free me from fear, teach me forgiveness, and make my life a witness to His light. Amen.",
  },
  {
    need: "Patient teaching and pastoral care",
    saints: "Saint Aidan of Lindisfarne",
    search: "Aidan Lindisfarne",
    note: "For teachers and patient formation.",
    keywords: ["teacher", "pastor", "gentle", "evangelism", "patience", "formation", "mission", "student", "guide", "peace"],
    prayer:
      "Holy Aidan, pray to God for me. Ask Christ to make my words gentle, patient, and full of His peace. Amen.",
  },
  {
    need: "Women leaders and wise learning",
    saints: "Saint Hilda of Whitby",
    search: "Hilda Whitby",
    note: "For women leaders and wise counsel.",
    keywords: ["woman", "women", "leader", "learning", "wisdom", "counsel", "community", "discernment", "abbess", "school"],
    prayer:
      "Holy Hilda, pray to God for me. Ask Christ to grant wisdom, clear counsel, and leadership shaped by humility. Amen.",
  },
  {
    need: "History and careful research",
    saints: "Saint Bede the Venerable",
    search: "Bede Venerable",
    note: "For students and historians.",
    keywords: ["study", "history", "research", "teacher", "student", "attention", "careful", "writing", "books", "learning"],
    prayer:
      "Venerable Bede, pray to God for me. Ask Christ to bless my study with attention, humility, and love for truth. Amen.",
  },
  {
    need: "Soldiers and sharing what you have",
    saints: "Saint Martin of Tours",
    search: "Martin Tours",
    note: "For soldiers leaving the service, and anyone asked to share.",
    keywords: ["soldier", "military", "veteran", "service", "poor", "share", "generosity", "cloak", "charity", "leaving"],
    prayer:
      "Holy Martin, soldier of Christ, pray to God for me. Teach me to see Christ in the one who is cold and poor, and to share what I have without fear. Amen.",
  },
  {
    need: "Order in work and prayer",
    saints: "Saint Benedict of Nursia",
    search: "Benedict Nursia",
    note: "For keeping a daily rule of work and prayer.",
    keywords: ["routine", "rule", "schedule", "discipline", "work", "balance", "order", "rhythm", "monastic", "habit"],
    prayer:
      "Holy Father Benedict, pray to God for me. Help me to pray and to work in good order, to listen with the ear of my heart, and to prefer nothing to the love of Christ. Amen.",
  },
  {
    need: "Brothers and sisters",
    saints: "Saint Scholastica",
    search: "Scholastica",
    note: "For siblings and friendships that grow apart.",
    keywords: ["brother", "sister", "sibling", "siblings", "friendship", "family", "distance", "love"],
    prayer:
      "Holy Scholastica, pray to God for my brothers and sisters. Keep our love for one another warm, and let us help each other toward Christ. Amen.",
  },
  {
    need: "Leaders and those who serve the poor",
    saints: "Saint Gregory the Dialogist",
    search: "Gregory Dialogist",
    note: "For anyone responsible for others.",
    keywords: ["leader", "leadership", "manager", "boss", "pastor", "responsibility", "poor", "decide", "decision"],
    prayer:
      "Holy Gregory, servant of the servants of God, pray to God for me. Make me humble in authority, merciful to the poor, and faithful in what has been given into my care. Amen.",
  },
  {
    need: "Courage to speak the truth",
    saints: "Saint Ambrose of Milan",
    search: "Ambrose Milan",
    note: "For speaking up to the powerful with respect, and for those preparing for baptism.",
    keywords: ["courage", "truth", "speak", "power", "injustice", "authority", "baptism", "convert", "catechumen"],
    prayer:
      "Holy Ambrose, pray to God for me. Give me courage to speak the truth in love, even to the powerful, and to stand firm in the faith. Amen.",
  },
  {
    need: "Leaving home and starting over",
    saints: "Saint Columba of Iona",
    search: "Columba Iona",
    note: "For emigrants and new beginnings.",
    keywords: ["move", "moving", "emigrate", "immigrant", "exile", "homesick", "new", "start", "abroad", "pilgrim"],
    prayer:
      "Holy Columba, pilgrim for Christ, pray to God for me. Be with me far from home, and make the place where I now live a place of prayer. Amen.",
  },
  {
    need: "Protecting someone in danger",
    saints: "Saint Alban of Britain",
    search: "Alban",
    note: "For those who shelter the hunted and stand in harm's way for another.",
    keywords: ["protect", "shelter", "refugee", "danger", "sacrifice", "persecuted", "defend", "hide"],
    prayer:
      "Holy Alban, protomartyr of Britain, pray to God for me. Give me courage to protect those in danger and to stand with Christ whatever it costs. Amen.",
  },
  {
    need: "Faithfulness in small things",
    saints: "Saint David of Wales",
    search: "David Wales",
    note: "For joy in doing little things well.",
    keywords: ["small", "little", "ordinary", "daily", "joy", "faithful", "chores", "humble"],
    prayer:
      "Holy David, pray to God for me. Help me to be joyful, to keep the faith, and to do the little things well. Amen.",
  },
];

const stopWords = new Set([
  "a",
  "about",
  "and",
  "are",
  "can",
  "do",
  "for",
  "help",
  "i",
  "im",
  "in",
  "is",
  "me",
  "my",
  "of",
  "on",
  "or",
  "pray",
  "prayer",
  "saint",
  "saints",
  "should",
  "the",
  "to",
  "who",
  "with",
]);

const crisisWords = ["suicide", "suicidal", "self-harm", "selfharm", "kill myself", "harm myself", "end my life"];

export function ocaSaintSearchUrl(query: string) {
  return `https://www.oca.org/saints/lives?search=${encodeURIComponent(query)}`;
}

export function tokenizeSaintQuery(query: string) {
  return query
    .toLowerCase()
    .replace(/[’']/g, "")
    .split(/[^a-z0-9-]+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 1 && !stopWords.has(word));
}

export function scorePatronNeed(item: PatronNeed, query: string) {
  const tokens = tokenizeSaintQuery(query);
  if (!tokens.length) return 0;

  const haystack = [item.need, item.saints, item.search, item.note, item.prayer, ...item.keywords]
    .join(" ")
    .toLowerCase();

  return tokens.reduce((score, token) => score + (haystack.includes(token) ? 1 : 0), 0);
}

export function findPatronNeeds(query: string, limit = 3) {
  return patronNeeds
    .map((item) => ({ item, score: scorePatronNeed(item, query) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.item.need.localeCompare(b.item.need))
    .slice(0, limit)
    .map(({ item }) => item);
}

export function isCrisisQuery(query: string) {
  const normalized = query.toLowerCase();
  return crisisWords.some((word) => normalized.includes(word));
}
