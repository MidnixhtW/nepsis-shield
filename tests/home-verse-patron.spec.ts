import { expect, test } from "./fixtures";
import type { Page } from "@playwright/test";
import { verseOfDay } from "../src/lib/verseOfDay";
import type { DailyData } from "../src/lib/orthocal";

// Today: the verse of the day under the quick links, word for word from the saved Gospel, and the patron card under it.
test.use({ serviceWorkers: "block" });

const GOSPEL = [
  { book: "LUK", chapter: 13, verse: 10, paragraph_start: true, content: "And he was teaching in one of the synagogues on the sabbath." },
  { book: "LUK", chapter: 13, verse: 11, content: "And, behold, there was a woman which had a spirit of infirmity eighteen years, and was bowed together," },
];
const EPISTLE = [{ book: "ROM", chapter: 8, verse: 28, content: "And we know that all things work together for good to them that love God." }];

function day(readings: unknown[]) {
  return { fast_level: 0, fast_level_desc: "No fast", feasts: [], saints: [], readings, abbreviated_reading_indices: [], tone: 3 };
}

const WITH_GOSPEL = day([
  { source: "Epistle", display: "Romans 8.28-30", passage: EPISTLE },
  { source: "Gospel", display: "Luke 13.10-17", passage: GOSPEL },
]);

async function serve(page: Page, json: unknown, offline = false) {
  await page.route("https://orthocal.info/**", (route) =>
    offline ? route.abort() : route.fulfill({ headers: { "access-control-allow-origin": "*" }, json }),
  );
}

function setPatron(page: Page, patron: { name: string; month: number; day: number }) {
  return page.addInitScript((value) => {
    localStorage.setItem("patron-saint:v1", JSON.stringify({ __wrapped: 1, v: value, ts: Date.now() }));
  }, patron);
}

function data(readings: DailyData["readings"]): DailyData {
  return {
    date: new Date(2026, 11, 18),
    calendarMode: "gregorian",
    fasting: { level: 0, description: "" },
    saints: [],
    lives: [],
    readings,
    sources: { ocaDailyUrl: "", orthocalApiUrl: "" },
  } as unknown as DailyData;
}

test("the verse is one whole verse of the Gospel, unchanged, or of the Epistle when there is no Gospel", () => {
  const fromGospel = verseOfDay(data({ gospel: { display: "Luke 13.10-17", passage: GOSPEL }, epistle: { display: "Romans 8.28-30", passage: EPISTLE }, others: [] }));
  // Verse 11 ends mid-sentence, so only verse 10 reads on its own.
  expect(fromGospel).toEqual({ text: GOSPEL[0].content, reference: "Luke 13:10", source: "Gospel" });

  const fromEpistle = verseOfDay(data({ epistle: { display: "Romans 8.28-30", passage: EPISTLE }, others: [] }));
  expect(fromEpistle).toEqual({ text: EPISTLE[0].content, reference: "Romans 8:28", source: "Epistle" });

  expect(verseOfDay(data({ others: [] }))).toBeUndefined();
  expect(verseOfDay(undefined)).toBeUndefined();
});

test("the verse of the day sits under the quick links, with its reference, Share and the whole reading", async ({ page }) => {
  await serve(page, WITH_GOSPEL);
  await page.clock.setFixedTime(new Date(2026, 11, 18, 9, 0));
  await page.goto("/today");
  const card = page.getByRole("region", { name: "Verse of the day" });
  await expect(card.locator("blockquote")).toHaveText(GOSPEL[0].content);
  await expect(card.locator("figcaption")).toHaveText("Luke 13:10");
  await expect(card.locator("figcaption")).toHaveCSS("font-style", "italic");
  await expect(card.getByRole("button", { name: "Share this verse" })).toBeVisible();

  // Directly under the quick links, on a flat plate (no background image).
  const quick = page.getByRole("navigation", { name: "Quick links" });
  const follows = await quick.evaluate((nav, verse) => nav.nextElementSibling === verse, await card.elementHandle());
  expect(follows).toBe(true);
  await expect(card).toHaveCSS("background-image", "none");

  const share = await card.getByRole("button", { name: "Share this verse" }).boundingBox();
  expect(share && share.height >= 44).toBeTruthy();

  const whole = card.getByRole("link", { name: "Read the whole Gospel" });
  const box = await whole.boundingBox();
  expect(box && box.height >= 44).toBeTruthy();
  // At 320px (200% zoom on a phone) nothing runs off the side.
  await page.setViewportSize({ width: 320, height: 700 });
  const overflow = await card.evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  await whole.click();
  await expect(page).toHaveURL(/\/read\?read=daily$/);
});

test("with no reading saved and no signal, the verse is left out", async ({ page }) => {
  await serve(page, WITH_GOSPEL, true);
  await page.goto("/today");
  await expect(page.getByRole("navigation", { name: "Quick links" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Verse of the day" })).toHaveCount(0);
});

test("the patron card follows the verse once a patron is chosen, and is left out before", async ({ page }) => {
  await serve(page, WITH_GOSPEL);
  await page.goto("/today");
  await expect(page.getByRole("region", { name: "Verse of the day" })).toBeVisible();
  await expect(page.getByText("Your patron saint")).toHaveCount(0);
  await expect(page.getByText("Choose your patron saint")).toHaveCount(0);

  await setPatron(page, { name: "St. Nicholas the Wonderworker", month: 12, day: 6 });
  await page.reload();
  const verse = page.getByRole("region", { name: "Verse of the day" });
  const patron = page.getByRole("link", { name: /Your patron saint/ });
  await expect(patron).toContainText("St. Nicholas the Wonderworker");
  const follows = await verse.evaluate((el, card) => el.nextElementSibling === card, await patron.elementHandle());
  expect(follows).toBe(true);
});
