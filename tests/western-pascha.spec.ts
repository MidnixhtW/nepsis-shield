// Eastern Catholic parishes that keep Easter with Rome; runs in Node, no browser page needed.
import { expect, test } from "@playwright/test";
import { currentSeason, isoDate, journeyDay, orthodoxPascha, paschaFor, westernPascha } from "../src/lib/fastingSeasons";
import { feastGreeting } from "../src/lib/feastGreetings";
import { greatFeast } from "../src/lib/greatFeasts";
import { liturgicalSeason } from "../src/lib/liturgicalSeason";
import { traditionPatch } from "../src/lib/tradition";
import { DEFAULT_SETTINGS } from "../src/lib/settings";

const d = (iso: string) => {
  const [y, m, day] = iso.split("-").map(Number);
  return new Date(y, m - 1, day);
};

test("western Pascha follows the Gregorian computus", () => {
  expect(["2024", "2025", "2026", "2027", "2028", "2038"].map((y) => isoDate(westernPascha(Number(y))))).toEqual([
    "2024-03-31", "2025-04-20", "2026-04-05", "2027-03-28", "2028-04-16", "2038-04-25",
  ]);
  // The two coincide some years.
  expect(isoDate(westernPascha(2025))).toBe(isoDate(orthodoxPascha(2025)));
  expect(isoDate(paschaFor(2027, "gregorian"))).toBe("2027-05-02");
  expect(isoDate(paschaFor(2027, "western"))).toBe("2027-03-28");
});

test("the moveable cycle moves with the chosen Pascha", () => {
  expect(greatFeast(d("2027-03-28"), "western")).toBe("Pascha, the Resurrection of Christ");
  expect(greatFeast(d("2027-03-28"), "gregorian")).not.toBe("Pascha, the Resurrection of Christ");
  expect(feastGreeting(d("2027-03-28"), "western")?.feast).toBe("Pascha");
  expect(liturgicalSeason(d("2027-03-01"), "western")).toBe("lent");
  expect(liturgicalSeason(d("2027-04-20"), "gregorian")).toBe("lent");
  expect(liturgicalSeason(d("2027-04-20"), "western")).toBe("pascha");
  expect(currentSeason(d("2027-04-20"), "western")?.season.id).not.toBe("great-lent");
  // Fixed feasts stay on the New Calendar.
  expect(feastGreeting(d("2026-12-25"), "western")?.greeting).toBe("Christ is born!");
});

test("choosing a tradition sets the Pascha reckoning", () => {
  expect(traditionPatch("melkite", DEFAULT_SETTINGS).calendarMode).toBe("western");
  expect(traditionPatch("byzantine-catholic", DEFAULT_SETTINGS).calendarMode).toBe("western");
  expect(traditionPatch("ukrainian-catholic", DEFAULT_SETTINGS).calendarMode).toBe("gregorian");
  expect(traditionPatch("orthodox", { ...DEFAULT_SETTINGS, calendarMode: "western" }).calendarMode).toBe("gregorian");
  expect(traditionPatch("orthodox", { ...DEFAULT_SETTINGS, calendarMode: "julian" }).calendarMode).toBe("julian");
});

test("Holy Week keeps its place when the Annunciation falls in it", () => {
  // Old Calendar 2029: Great Saturday is April 7 civil, which is March 25 on the Julian calendar.
  const found = currentSeason(d("2029-04-07"), "julian");
  expect(found?.season.id).toBe("holy-week");
  const day = found ? journeyDay(found.season, found.index, "julian") : undefined;
  expect(day?.title).toBe("Great and Holy Saturday");
  expect(day?.theme).toContain("Annunciation");
  expect(day?.practice).toContain("wine and oil");
});

test("the Paschal season changes the opening of the daily prayers", async () => {
  const { buildFlow } = await import("../src/content/dailyPrayerSteps");
  const titles = (iso: string) => buildFlow("morning", "standard", { day: d(iso), calendar: "gregorian" }).map((s) => s.title);
  expect(titles("2027-05-10")).toContain("Christ is risen"); // Pascha + 8
  expect(titles("2027-05-10")).not.toContain("O Heavenly King");
  expect(titles("2027-06-12")).not.toContain("O Heavenly King"); // after the Ascension
  expect(titles("2027-06-12")).not.toContain("Christ is risen");
  expect(titles("2027-07-01")).toContain("O Heavenly King");
});
