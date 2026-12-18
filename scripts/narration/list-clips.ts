// Lists every prayer clip the app can play, with its id and the exact text a reader records, as JSON.
// Each clip is built the way the screen that plays it builds it, so an id here is the file the app looks for:
// public/audio/<reader>/<id>.mp3. Run it after any change to a prayer's words; a changed word is a new clip.
//
//   npx tsx --tsconfig tsconfig.json scripts/narration/list-clips.ts > narration-samples/all.json
//   npx tsx --tsconfig tsconfig.json scripts/narration/list-clips.ts --missing abba > narration-samples/abba.json
//
// --missing <reader> keeps only the clips with no recording in public/audio/<reader>. Clips come in recording
// order: first those a Listen button or the daily prayers play on a screen people open directly, most heard first;
// then those heard only once someone adds that prayer to their daily prayers.
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

// Some modules read the device's storage when called; give them an empty one.
const globals = globalThis as Record<string, unknown>;
globals.window ??= {
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() {},
};

const { clipId, spokenText } = await import("../../src/lib/narrationText.ts");
const daily = await import("../../src/content/dailyPrayerSteps.ts");
const book = await import("../../src/content/prayerBookTexts.ts");
const { SHARED_PRAYERS, WESTERN_PRAYERS } = await import("../../src/content/sharedPrayers.ts");
const { litanyOfHumility } = await import("../../src/content/litanyOfHumility.ts");
const { PRAYERS_FOR_NOW } = await import("../../src/content/prayersForNow.ts");
const rosary = await import("../../src/content/rosary.ts");
const office = await import("../../src/content/westernOffice.ts");
const { WESTERN_COMPLINE } = await import("../../src/content/westernCompline.ts");
const { prayerNarration, serviceNarration } = await import("../../src/content/services/narration.ts");
const { SERVICES } = await import("../../src/content/services/index.ts");
const { COMMUNION_AFTER, COMMUNION_BEFORE } = await import("../../src/content/communionPrayers.ts");
const { SLEEP_STEPS } = await import("../../src/content/sleepPrayers.ts");
const { GROUND_STEPS } = await import("../../src/content/groundReset.ts");
const learn = await import("../../src/content/prayersToLearn.ts");
const family = await import("../../src/content/familyPrayer.ts");
const { MY_PATRONS } = await import("../../src/content/myPatrons.ts");
const { patronNeeds } = await import("../../src/lib/patronSaints.ts");
const { GUIDE_SAINTS } = await import("../../src/lib/churchGuide.ts");
const guide = await import("../../src/content/fieldManual.ts");
const { roleTitle, loadPrayerCatalog } = await import("../../src/lib/myPrayers.ts");
const { ADVENT_WEEKS } = await import("../../src/content/westernAdvent.ts");
const { STANDREW_STATIONS } = await import("../../src/content/churchBooks/standrewStations.ts");
const { STM_PRAYERS } = await import("../../src/content/churchBooks/stTikhon.ts");
const { TERRYVILLE_PRAYERS } = await import("../../src/content/churchBooks/terryville.ts");
const { STANDREW_PRAYERS } = await import("../../src/content/churchBooks/stAndrew.ts");
const { RITUAL_PRAYERS } = await import("../../src/content/churchBooks/orthodoxRitual.ts");
const { default: STANDREW_PSALTER } = await import("../../src/content/churchBooks/standrewPsalter.ts");
const { prayedLines } = await import("../../src/lib/churchBooks.ts");
const { loadBookServices } = await import("../../src/content/services/index.ts");
const seasons = await import("../../src/lib/fastingSeasons.ts");

const ROOT = path.resolve(import.meta.dirname, "../..");

// Lower ranks are recorded first.
const RANK = {
  dailyRule: 1,
  prayerTexts: 2,
  everyday: 3, // Holy Communion, Sleep, the Jesus Prayer, Psalm 90, the prayer for a hard moment
  saints: 4,
  services: 5,
  other: 6,
  story: 7,
  addedOnly: 8, // heard only once someone adds the prayer to their daily prayers
} as const;

type Clip = { id: string; text: string; chars: number; rank: number; places: string[]; also?: string };
const clips = new Map<string, Clip>();

/**
 * One clip as a screen plays it. `also` is a second recording the screen accepts in its place (Prayer texts blocks
 * recorded with their title said first), so a clip is only missing when neither exists.
 */
function add(place: string, rank: number, lines: string[], also?: string[]) {
  const text = spokenText(lines);
  if (!text) return;
  const id = clipId(text);
  const clip = clips.get(id);
  if (clip) {
    clip.rank = Math.min(clip.rank, rank);
    if (!clip.places.includes(place)) clip.places.push(place);
    // A place that takes only these lines (the daily prayers) needs this recording itself.
    if (!also) delete clip.also;
    return;
  }
  clips.set(id, { id, text, chars: text.length, rank, places: [place], ...(also ? { also: clipId(spokenText(also)) } : {}) });
}

// Daily prayers, every length and hour, and the Paschal season's "Christ is risen" (DailyPrayerFlow, step.body).
for (const time of ["morning", "evening", "night"] as const) {
  for (const mode of ["short", "standard", "long", "seraphim", "watch"] as const) {
    for (const extras of [{}, { day: new Date(2027, 4, 5), calendar: "gregorian" as const }]) {
      for (const step of daily.buildFlow(time, mode, extras)) add(`Daily prayers (${time}, ${mode}): ${step.title}`, RANK.dailyRule, step.body);
    }
  }
}

// Prayer texts (PrayerBook). A block plays the lines alone, or a recording made with its title first.
const BLOCKS: Array<[string, string[]]> = [
  ["Common starting prayers", book.sharedPrayerBasics],
  ["Repentance", book.repentancePrayer],
  ["Grief and hope", book.griefPrayer],
  ["Thanksgiving", book.thanksgivingPrayer],
  ["Mercy today", book.mercyPrayer],
  ["When I cannot be at Liturgy", book.absentFromLiturgyPrayer],
  ["Invocation", book.stMichaelInvocation],
  ["Before watch or duty", book.stMichaelBeforeWatch],
  ["Protection without hatred", book.stMichaelProtection],
  ["Morning Prayers", book.morningTrinity],
  ["To the Father", book.morningFather],
  ["To the Theotokos", book.morningTheotokos],
  ["To the Guardian Angel", book.morningAngel],
  ["To one's Patron Saint", book.morningPatron],
  ["Evening Prayers", book.eveningIntro],
  ["To the Father", book.eveningFather],
  ["To Jesus Christ", book.eveningChrist],
  ["To the Holy Spirit", book.eveningSpirit],
  ["To the Virgin Theotokos", book.eveningTheotokos],
  ["Before sleep", book.nightPrayer],
  ["Before meals", book.beforeMeals],
  ["After meals", book.afterMeals],
  ["Short prayers to the Theotokos", book.theotokosShort],
  ...book.favoritePrayerOptions.map((prayer): [string, string[]] => [prayer.title, prayer.lines]),
];
for (const [title, lines] of BLOCKS) add(`Prayer texts: ${title}`, RANK.prayerTexts, lines, prayerNarration(title, lines));
for (const prayer of [...SHARED_PRAYERS, ...WESTERN_PRAYERS]) add(`Prayer texts, shared and Western: ${prayer.title}`, RANK.prayerTexts, prayer.lines);
add("Prayer texts, Western: Litany of Humility", RANK.prayerTexts, litanyOfHumility);
for (const [key, help] of Object.entries(PRAYERS_FOR_NOW)) {
  for (const prayer of help.prayers) add(`Prayer texts ?for=${key}: ${prayer.title}`, RANK.prayerTexts, prayer.lines);
}
for (const prayer of book.SAINT_PRAYERS) add(`Prayers to the saints: ${prayer.title}`, RANK.saints, prayer.lines);
// The church prayer books (PrayerBook, a saint's page, Holy Communion): the prayed lines, rubrics left out. The
// Prayer texts blocks also take a recording made with the title said first.
for (const prayer of [...STM_PRAYERS, ...TERRYVILLE_PRAYERS, ...STANDREW_PRAYERS, ...RITUAL_PRAYERS]) {
  const lines = prayedLines(prayer.lines);
  add(`Church prayer books: ${prayer.title}`, prayer.saintId ? RANK.saints : RANK.prayerTexts, lines, prayerNarration(prayer.title, lines));
}

// The prayers said every day or in a hard moment.
for (const prayer of [...COMMUNION_BEFORE, ...COMMUNION_AFTER]) add(`Holy Communion: ${prayer.title}`, RANK.everyday, prayer.lines);
for (const step of SLEEP_STEPS) if (step.prayer) add(`Sleep: ${step.title}`, RANK.everyday, [step.body]);
for (const step of GROUND_STEPS) if (step.prayer) add("Need help now: Prayer for a hard moment", RANK.everyday, [step.body]);
add("Jesus Prayer page and Pause", RANK.everyday, book.jesus);
add("Psalm 90", RANK.everyday, learn.findPrayerToLearn("psalm-90")?.sections ?? learn.PSALM_90_VERSES);

// Saints: the Saints page needs and each saint's prayer page share the same texts; the patron shelf.
for (const need of patronNeeds) add(`Saints, for ${need.need.toLowerCase()}: ${need.saints}`, RANK.saints, [need.prayer]);
for (const saint of GUIDE_SAINTS) add(`Saint prayer page: ${saint.name}`, RANK.saints, [saint.prayer]);
for (const patron of MY_PATRONS) add(`Patron shelf: ${patron.name}`, RANK.saints, [patron.prayer]);

// Services, one clip per part (ServicesLibrary).
for (const service of [...SERVICES, ...(await loadBookServices())]) {
  const { blocks } = (await service.load()).default;
  serviceNarration(blocks).forEach((lines, index) => add(`${service.title}, part ${index + 1}`, RANK.services, lines));
}

// Everything else with a Listen button.
for (const set of ["joyful", "luminous", "sorrowful", "glorious"] as const) {
  rosary.rosaryNarration(set).forEach((lines, index) => add(`Rosary, ${set} ${index + 1}`, RANK.other, lines));
}
add("The Angelus", RANK.other, rosary.marianAntiphonNarration(rosary.angelus));
add("Regina Caeli", RANK.other, rosary.marianAntiphonNarration(rosary.reginaCaeli));
for (const [name, steps] of [["Western morning", office.WESTERN_MORNING], ["Western evening", office.WESTERN_EVENING], ["Western Compline", WESTERN_COMPLINE]] as const) {
  office.westernOfficeNarration(steps).forEach((lines, index) => add(`${name}, part ${index + 1}`, RANK.other, lines));
}
for (const prayer of learn.PRAYERS_TO_LEARN) add(`Learn by heart: ${prayer.title}`, RANK.other, prayer.sections);
for (const step of family.EVENING_PRAYER) if (step.say) add(`Family, pray tonight: ${step.title}`, RANK.other, step.say.split(/\n+/).filter(Boolean));
for (const prayer of family.CHILD_PRAYERS) if (!prayer.text.includes("(")) add(`Family, prayers to learn: ${prayer.text.slice(0, 40)}`, RANK.other, [prayer.text]);
for (const entry of guide.manualEntries) add(`Life and service guide: ${entry.title}`, RANK.other, [entry.prayer]);
for (const role of guide.roleSections) add(`Life and service guide: ${roleTitle(role.title)}`, RANK.other, [role.prayer]);
ADVENT_WEEKS.forEach((week, index) => add(`Advent collect, week ${index + 1}`, RANK.other, [week.collect]));
// The Way of the Cross (StationsGuide): one part per printed heading, read as the services are.
serviceNarration(STANDREW_STATIONS.text.blocks).forEach((lines, index) => add(`Way of the Cross, part ${index + 1}`, RANK.other, lines));
// The Psalter (PsalterReader): each psalm, and each printed part of Psalm 119, with "Psalm N." before its first verses.
for (const psalm of STANDREW_PSALTER) {
  const parts = psalm.parts?.length
    ? psalm.parts.map((part, index) => psalm.verses.filter((verse) => verse.n >= part.startVerse && verse.n < (psalm.parts?.[index + 1]?.startVerse ?? Infinity)))
    : [psalm.verses];
  parts.forEach((verses, index) => add(`Psalter: Psalm ${psalm.number}${parts.length > 1 ? `, part ${index + 1}` : ""}`, RANK.other, [...(index === 0 ? [`Psalm ${psalm.number}.`] : []), ...verses.map((verse) => verse.text)]));
}
// A fast's prayer of the day, over enough years and calendars to meet every one, and the season's prayer.
for (let year = 2026; year <= 2030; year += 1) {
  for (const calendar of ["gregorian", "julian", "western"] as const) {
    for (const season of seasons.seasonsForYear(year, calendar)) {
      for (let index = 0; index < season.length; index += 1) {
        const day = seasons.journeyDay(season, index, calendar);
        if (day.prayer) add(`${season.name}, prayer of the day: ${day.prayer.source}`, RANK.other, [day.prayer.text]);
      }
    }
  }
}
for (const story of family.SAINT_STORIES) add(`Saint story: ${story.title}`, RANK.story, [`${story.title}.`, ...story.story, story.lesson]);

// Prayers added to the daily prayers (DailyPrayerFlow plays the catalog's lines). Most are the same words as a
// page above, so one recording serves both.
for (const prayer of await loadPrayerCatalog()) add(`Added to my prayers (${prayer.group}): ${prayer.title}`, RANK.addedOnly, prayer.lines);

// Not listed: "Remember, O Lord" is built from the person's own names, and the Arabic prayers need an Arabic voice.

const args = process.argv.slice(2);
const at = args.indexOf("--missing");
const reader = at >= 0 ? args[at + 1] : undefined;
if (at >= 0 && !reader) {
  console.error("Usage: list-clips.ts --missing <reader>   (a folder in public/audio, such as abba)");
  process.exit(1);
}
const recorded = (name: string) => {
  const folder = path.join(ROOT, "public", "audio", name);
  return new Set(existsSync(folder) ? readdirSync(folder).filter((file) => file.endsWith(".mp3")).map((file) => file.slice(0, -4)) : []);
};
const have = reader ? recorded(reader) : null;

const list = [...clips.values()]
  .filter((clip) => !have || !(have.has(clip.id) || (clip.also && have.has(clip.also))))
  .sort((a, b) => a.rank - b.rank)
  .map(({ id, text, chars, places, also }) => ({ id, label: places[0], places, chars, text, ...(also ? { alsoAccepts: also } : {}) }));

console.log(
  JSON.stringify({ ...(reader ? { missingFor: reader } : {}), count: list.length, characters: list.reduce((n, clip) => n + clip.chars, 0), clips: list }, null, 2),
);
