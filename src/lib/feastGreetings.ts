// The traditional greetings exchanged on the great feasts, for the days they are used.
// Kept free of app imports so it can be tested directly.
import { churchDate, daysBetween, paschaFor, type ChurchCalendar } from "./fastingSeasons";

export type FeastGreeting = { feast: string; greeting: string; response: string };

const PASCHA: Omit<FeastGreeting, "feast"> = { greeting: "Christ is risen!", response: "Indeed He is risen!" };

/** The Paschal greeting in the languages it is most often heard in North American parishes: the English and Arabic the
 *  app already uses, and the standard Greek, Church Slavonic, Romanian and Spanish forms. For the Paschal share card. */
export const PASCHAL_GREETINGS: Array<{ language: string; lang: string; text: string }> = [
  { language: "English", lang: "en", text: `${PASCHA.greeting} ${PASCHA.response}` },
  { language: "Greek", lang: "el", text: "Χριστὸς ἀνέστη! Ἀληθῶς ἀνέστη!" },
  { language: "Church Slavonic", lang: "cu", text: "Христос воскресе! Воистину воскресе!" },
  { language: "Romanian", lang: "ro", text: "Hristos a înviat! Adevărat a înviat!" },
  { language: "Arabic", lang: "ar", text: "المسيحُ قام! حقًّا قام!" },
  { language: "Spanish", lang: "es", text: "¡Cristo ha resucitado! ¡En verdad ha resucitado!" },
];

export function feastGreeting(day: Date, calendar: ChurchCalendar): FeastGreeting | null {
  const fromPascha = daysBetween(paschaFor(day.getFullYear(), calendar), day);
  // The Paschal greeting is used from Pascha through the Leave-taking (day 38).
  if (fromPascha === 0) return { feast: "Pascha", ...PASCHA };
  if (fromPascha > 0 && fromPascha <= 38) return { feast: "Paschal season", ...PASCHA };
  if (fromPascha === 39) return { feast: "The Ascension", greeting: "Christ is ascended!", response: "From earth to heaven!" };

  const church = churchDate(day, calendar);
  const month = church.getMonth() + 1;
  const date = church.getDate();
  if (month === 12 && date >= 25) {
    return { feast: date === 25 ? "The Nativity of Christ" : "Nativity season", greeting: "Christ is born!", response: "Glorify Him!" };
  }
  if (month === 1 && date >= 6 && date <= 14) {
    return { feast: date === 6 ? "Theophany" : "Theophany season", greeting: "Christ is baptized!", response: "In the river Jordan!" };
  }
  return null;
}
