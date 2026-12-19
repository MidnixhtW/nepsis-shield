export type ReleaseNote = {
  version: string;
  date: string;
  title: string;
  changes: string[];
};

/** The Android build number (V + the GitHub run number), or "web" on the website. */
export const CURRENT_BUILD = import.meta.env.VITE_APK_VERSION || "web";

/** The release from package.json without a trailing ".0" ("1.0.0" shows as "1.0"). Bump it there and add a note below when shipping. */
export const CURRENT_VERSION = __APP_VERSION__.replace(/\.0$/, "");

// Newest first. Written for the people using the app, not for developers.
export const RELEASE_NOTES: ReleaseNote[] = [
  {
    version: "1.8",
    date: "December 19, 2026",
    title: "Every saint of the year",
    changes: [
      "Every saint on the OCA calendar now has a page in the app, with the troparion and kontakion and the life, from the Orthodox Church in America, used with permission.",
      "Open any day to see all its saints, or search for a saint by name. Old Calendar dates follow your setting.",
      "A day you open once stays on your phone for when you have no signal.",
      "The lives are still being added. Until a saint's life arrives, the page has the hymns and a link to the life on oca.org.",
    ],
  },
  {
    version: "1.7",
    date: "December 18, 2026",
    title: "Prayers from four church books",
    changes: [
      "More than a hundred prayers from four prayer books, used with the blessing of the churches that publish them: Prayers for Morning, Day and Night (St. Tikhon's Monastery Press), A Book of Prayers (Sts. Cyril and Methodius Church, Terryville), the Saint Andrew Service Book and the Orthodox Ritual. Each prayer names its book.",
      "New morning, daytime, meal and bedtime prayers, prayers for many needs, longer prayers before and after Communion, and full prayers to St Nicholas, St Herman, St Innocent and the guardian angel.",
      "For the Western Rite: the whole Psalter read through the month, the Stations of the Cross as the Saint Andrew book prints them, the Litany, the Litany of the Saints, prayers for the dying and the Office of the Dead.",
      "Parts that only a priest may say are left out.",
    ],
  },
  {
    version: "1.6.3",
    date: "December 18, 2026",
    title: "St Basil and St John the Forerunner",
    changes: [
      "St Basil the Great and St John the Forerunner now have their own pages with historic icons. St John's prayer comes from the prayer book of Sts. Cyril and Methodius Orthodox Church in Terryville, Connecticut, used with their blessing.",
    ],
  },
  {
    version: "1.6.2",
    date: "December 18, 2026",
    title: "Real icons on more tiles and saints",
    changes: [
      "Twelve more tiles and fourteen saints now show historic icons, among them the Mystical Supper, St Mary of Egypt, St Seraphim and St Olga. About lists each one with its painter, date and source.",
    ],
  },
  {
    version: "1.6.1",
    date: "December 18, 2026",
    title: "Steadier prayer screens, and no visit counts",
    changes: [
      "The website no longer counts visits. There is no analytics and no cookies.",
      "In the Rosary, Next keeps the new prayer in view, and the end is read out to screen readers. Night watch now turns the rosary and the prayer rope fully red.",
      "Praying in the dark on a phone that cannot vibrate, like iPhone, gives two soft taps at each decade or marker. You can turn the sound off in the same place.",
      "The Bible reader stops at the last chapter of each book and says plainly when you are offline.",
      "On tablets and phones held sideways, the tabs sit in a rail on the left so they are always in reach.",
      "The play control is called Listen everywhere, and Sleep has one red button.",
    ],
  },
  {
    version: "1.6",
    date: "December 18, 2026",
    title: "Dark only, in black, gold and wine",
    changes: [
      "The app is now dark only. The new default is Iconostasis, in black, gold and wine red. Vigil, Midnight and Night watch stay. If you used a light theme or Follow the Church year, the app now shows Iconostasis, and you can pick another in Settings.",
      "Today opens on a framed card for the hour with the day's icon, and you can swipe to the readings and the fast. Under it are buttons for Favorites, My rule, Recent and Help now.",
      "Today and many tiles now show historic icons. The other tiles show a painting or a gold mark, and most saints show their initial, until their icons are added.",
      "Every prayer now has a Listen button. Prayers with a recording play it, and the rest use your device's voice until they are recorded.",
    ],
  },
  {
    version: "1.5",
    date: "December 17, 2026",
    title: "Ten looks, and easier to find your way",
    changes: [
      "Ten themes drawn from church life: Parchment, Gesso and lapis, Athos stone, Paschal, Theophany, Vigil, Olive and brass, Lenten, Midnight and Night watch. Setup now asks which one you want, and Follow the Church year changes it with the seasons.",
      "Your rule, prayer list, journal and groups now live under Me, and every page lights the tab it belongs to.",
      "Each page has a link back to where it sits, and the search box shows the places you opened last.",
    ],
  },
  {
    version: "1.4",
    date: "November 24, 2026",
    title: "Reminders as notifications",
    changes: [
      "Prayer reminders now arrive as real notifications in the browser and the web app too, not only in the Android app. On iPhone, add the app to your Home Screen first.",
      "When a new version is ready, the app tells you and offers a refresh.",
      "Five shield prayers sit right under Begin on Today: Angry, Anxious, Tempted, Tired and Proud, one tap each (since changed).",
      "Lectio Divina: pray slowly with today's Gospel in four steps, from Pray or from Today's readings.",
      "Prayers shared by Catholics and Orthodox, a Western prayers section with the Litany of Humility, and the Way of the Cross. The Litany can be added to morning prayers, and Western Rite users can set an Angelus reminder at noon.",
      "A saying of the Fathers after each prayer, an Offline ready badge when readings come from your saved copy, and larger buttons and clearer text throughout.",
      "Tap Fathers under any verse of the Gospels to read the Church Fathers on it: Chrysostom, Augustine, Cyril and more, without losing your place.",
      "The lives of the day's saints, under Saints and fast on Today, saved for two weeks so they read with no signal.",
      "The Te Deum, the Gloria and the Magnificat; a prayer for when you cannot be at Liturgy; Western Compline; a novena tracker; and the Advent wreath for Western Rite users.",
    ],
  },
  {
    version: "1.3",
    date: "November 6, 2026",
    title: "Ready with no signal",
    changes: [
      "The next two weeks of the Church calendar (saints, fasting, tone and the day's readings) are kept on your device and refreshed whenever you have a connection, so Today opens instantly on a flight, in the field or anywhere with no signal.",
      "Save your reader's recordings for offline listening in Settings > Reader, so the prayers play with no signal too.",
      "A one-tap choice on Today between Standard, Short and the new Watch rule: about a minute of the Trisagion, St Michael's protection and the Jesus Prayer, for the days that leave no room.",
      "Watchfulness mode for the Jesus Prayer: the screen goes fully black, any tap counts a knot, and a firm pulse marks every 10, 33, 50 or 100.",
      "The Bible now reads the Old Testament in the Septuagint (Brenton's English) and the New Testament in the NKJV by default, the pattern of the Orthodox Study Bible. The weekly Psalter follows the Septuagint's kathismata.",
      "The Rosary can follow the Luminous pattern, and picks the day's mysteries by itself.",
      "Saints of the West, with eight new patrons and two new stories for children: St Martin's cloak and St Cuthbert's otters.",
      "A Privacy Policy, Terms of Use and Cookie Policy, linked at the bottom of every page. Prayer groups now ask you to agree before your name or requests are sent.",
      "The icons on Today and the install QR code now come from this site itself, so loading them asks no other site and sets no cookies. Website visit counts skip anyone whose browser asks not to be tracked.",
    ],
  },
  {
    version: "1.2",
    date: "November 5, 2026",
    title: "One tap to pray",
    changes: [
      "Today opens with the prayers for this hour: morning, evening or night, with how long they take and a Begin button that opens them full screen.",
      "Pray and Learn now open on large tiles, each one tap from its practice or topic, with a way back at the top.",
      "A new Me tab in place of More: a week of dots for the days you prayed (since removed), your favorites, recently opened places, your rule, names, journal and groups, and Settings.",
      "Star any practice, service or topic to keep it on Me and on Today.",
      "Read aloud now has a small player above the tabs, with pause, skip and stop, and keeps reading while you move around the app. Daily readings and the saint stories for children can be read aloud too.",
      "Recorded readers: the morning, evening and night prayers, St. Seraphim's rule and the saint stories are now read by recorded voices (Abba, Anna, Timba and Maria), made with ElevenLabs. Choose your reader in Settings or in the full-screen prayer. They play in the Android app too.",
      "Quieter screens: the length and reading options for daily prayer fold away, and the saved-copy notice shows only when today's content could not be refreshed.",
    ],
  },
  {
    version: "1.1",
    date: "November 4, 2026",
    title: "Pray with the whole Church",
    changes: [
      "Services: Small Compline, the Hours, the Akathist to the Theotokos, the Three Canons before Communion, the Panikhida for the departed, and the Canon for those fallen in battle, with a section menu, text size and read-aloud.",
      "A word from the Desert Fathers on Today, a new saying each day.",
      "Prayer groups: make a private group for your family, parish or friends, share prayer requests, and see who has prayed today. No accounts.",
      "Family prayer: a five-minute evening prayer for parents and children, prayers children can learn, and saint stories for bedtime.",
      "Android: a Today widget for the home screen with the feast or fast and the day's saying.",
    ],
  },
  {
    version: "1.0",
    date: "November 4, 2026",
    title: "Church life through the year",
    changes: [
      "Preparing for Holy Communion: a short checklist, the prayers before Communion, and the thanksgiving prayers after.",
      "Memorial days: add the date someone reposed to see their 3rd, 9th and 40th days and yearly anniversaries, plus the Saturdays of Souls, with reminders.",
      "Name days: choose your patron saint in Settings and Today greets you on the eve and the day, on the New or Old Calendar.",
      "Feast greetings on Today for Pascha, the Ascension, the Nativity and Theophany, with a button to send the greeting.",
      "Learn is now four groups (Start, Faith, Worship, Resources), laid out the same way as Pray (since changed).",
      "On busy days Today shows two occasions and folds the rest behind “Also today”.",
      "Faster first load: pages you open less often now load only when you open them.",
      "Security update for the Android app, and unused parts removed.",
    ],
  },
  {
    version: "0.9",
    date: "November 3, 2026",
    title: "For everyone, with a new look",
    changes: [
      "Everyday life comes first; support for those who serve (military, police, fire and EMS) remains as a second focus.",
      "Olive & Brass is the default look, with Parchment, Black & Red and Blue & Cream to choose from during setup.",
      "Fasting-season journeys on Today, a reminder the evening before each fast, and an invite button to keep the fast with others.",
      "A commemoration list of the living and the departed, ready to print for your parish.",
      "St. Seraphim's rule as a prayer length, a full-screen prayer view that can read aloud, and the hour of prayer in the header.",
      "Setup accepts several needs, offers versions of each rule, and asks which calendar your parish keeps.",
      "Today shows the day's main feasts and marks the warrior saints.",
      "Help is at the top of every screen, with a guided reset and Psalm 90.",
      "Scripture and prayers are set in Literata for easier reading.",
      "Back up all your app data, with a monthly reminder.",
    ],
  },
  {
    version: "0.5",
    date: "September 2026",
    title: "The Creed and steadier layouts",
    changes: [
      "An interactive Nicene Creed memorizer that remembers your progress.",
      "Three selectable color themes.",
      "Layouts that hold up on phones, tablets and desktops.",
    ],
  },
  {
    version: "0.1",
    date: "July 2026",
    title: "Life & Service foundation",
    changes: [
      "The Orthodox Life & Service Guide for daily life, duty, stress, travel, grief, courage, the sick and wounded, the departed, and thanksgiving after danger.",
      "Daily prayer, Scripture readings, the saints of the day and the fasting calendar.",
      "An Android app download page with install instructions.",
      "Works offline for the main screens.",
    ],
  },
];
