// Opened from a help choice (Angry, Proud, Missing church): the prayer for that moment comes first, open, above the
// prayer texts. Kept here so the recording scripts can read the same words the screen shows.
import { SHARED_PRAYERS, type SharedPrayer } from "@/content/sharedPrayers";
import { litanyOfHumility, LITANY_OF_HUMILITY_NOTE } from "@/content/litanyOfHumility";
import { absentFromLiturgyPrayer } from "@/content/prayerBookTexts";

const ST_EPHREM = SHARED_PRAYERS.find((prayer) => prayer.id === "st-ephrem");
export const PRAYERS_FOR_NOW: Record<string, { title: string; first: string; prayers: SharedPrayer[] }> = {
  angry: {
    title: "When anger rises",
    first: "Stop before you speak or act. Breathe slowly three times, and pray these words quietly.",
    prayers: [
      { id: "anger-jesus-prayer", title: "The Jesus Prayer", origin: "Say it slowly with each breath, as many times as you need.", lines: ["Lord Jesus Christ, Son of God, have mercy on me, a sinner."] },
      { id: "anger-guard", title: "Guard my words", origin: "From the Life and service guide.", lines: ["Lord Jesus Christ, guard my mind, my words, and my hands. Make me watchful without fear, firm without anger, and merciful without weakness. Amen."] },
      ...(ST_EPHREM ? [ST_EPHREM] : []),
    ],
  },
  proud: {
    title: "Asking for humility",
    first: "Pray slowly. Let each line land before the next.",
    prayers: [
      ...(ST_EPHREM ? [ST_EPHREM] : []),
      { id: "litany-of-humility", title: "Litany of Humility", origin: LITANY_OF_HUMILITY_NOTE, lines: litanyOfHumility },
    ],
  },
  away: {
    title: "When you cannot be at Liturgy",
    first: "Turn toward your parish in heart, and pray with the Church from where you are.",
    prayers: [{ id: "absent-liturgy", title: "When I cannot be at Liturgy", origin: "Prayed in union with the Liturgy wherever it is served today.", lines: absentFromLiturgyPrayer }],
  },
};
