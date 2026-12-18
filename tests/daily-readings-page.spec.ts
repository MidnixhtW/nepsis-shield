import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

// The day's readings read as one page: the day's name at the top, then each reading under its own heading.

const DAY = {
  fast_level: 0,
  fast_level_desc: "No fast",
  titles: ["Friday of the 31st Week after Pentecost"],
  summary_title: "31st Week after Pentecost. Tone 6.",
  feasts: [],
  saints: [],
  abbreviated_reading_indices: [0, 1],
  readings: [
    {
      source: "Epistle",
      display: "Romans 8.28-30",
      short_display: "Rom 8.28-30",
      passage: [
        { book: "ROM", chapter: 8, verse: 28, paragraph_start: true, content: "And we know that all things work together for good to them that love God." },
        { book: "ROM", chapter: 8, verse: 29, content: "For whom he did foreknow, he also did predestinate." },
        { book: "ROM", chapter: 8, verse: 30, paragraph_start: true, content: "Moreover whom he did predestinate, them he also called." },
      ],
    },
    {
      source: "Gospel",
      display: "Luke 13.10-17",
      short_display: "Lk 13.10-17",
      passage: [
        { book: "LUK", chapter: 13, verse: 10, paragraph_start: true, content: "And he was teaching in one of the synagogues on the sabbath." },
        { book: "LUK", chapter: 13, verse: 11, content: "And, behold, there was a woman which had a spirit of infirmity eighteen years." },
      ],
    },
    {
      source: "Matins Gospel",
      display: "John 20.1-10",
      short_display: "Jn 20.1-10",
      passage: [{ book: "JOH", chapter: 20, verse: 1, paragraph_start: true, content: "The first day of the week cometh Mary Magdalene early." }],
    },
  ],
};

async function openReadings(page: Page, theme = "iconostasis") {
  await page.addInitScript((name) => {
    localStorage.setItem("ortho-companion:tactical-appearance", name);
    localStorage.setItem("nepsis:theme-chosen", JSON.stringify({ __wrapped: 1, v: true, ts: Date.now() }));
  }, theme);
  await page.route("https://orthocal.info/api/**", (route) => route.fulfill({ json: DAY }));
  await page.clock.setFixedTime(new Date(2026, 11, 18, 9, 0));
  await page.goto("/read?read=daily");
  await expect(page.getByText("And he was teaching in one of the synagogues on the sabbath.")).toBeVisible();
}

test("the readings open under the day's name, each with its heading and reference", async ({ page }) => {
  await openReadings(page);
  const article = page.getByRole("article", { name: "Friday of the 31st Week after Pentecost" });
  await expect(article.getByRole("heading", { level: 2 })).toHaveCSS("text-align", "center");
  await expect(article.getByText("Today, Friday, December 18")).toBeVisible();

  const headings = article.getByRole("heading", { level: 3 });
  await expect(headings).toHaveText(["Epistle", "Gospel", "Matins Gospel"]);
  const epistle = article.getByRole("region", { name: "Epistle" });
  await expect(epistle.getByText("Romans 8.28-30")).toBeVisible();
  // The calendar's paragraph marks set the text as paragraphs; the words are the feed's own.
  await expect(epistle.locator(".scripture-text p")).toHaveCount(2);
  await expect(epistle.locator(".scripture-text p").first()).toHaveText(
    "And we know that all things work together for good to them that love God. For whom he did foreknow, he also did predestinate.",
  );

  // The Matins Gospel, once folded away, now reads on the same page.
  await expect(article.getByText("The first day of the week cometh Mary Magdalene early.")).toBeVisible();

  // A thin rule between readings, none above the first.
  const gospel = article.getByRole("region", { name: "Gospel", exact: true });
  await expect(gospel).toHaveCSS("border-top-width", "1px");
  await expect(epistle).toHaveCSS("border-top-width", "0px");
});

test("each reading's tools sit quietly under it, and text size changes every reading", async ({ page }) => {
  await openReadings(page);
  const gospel = page.getByRole("region", { name: "Gospel", exact: true });
  const share = gospel.getByRole("button", { name: "Share this verse" });
  await expect(share).toBeVisible();
  // Under the text, not above it.
  const textBox = await gospel.locator(".scripture-text").boundingBox();
  const shareBox = await share.boundingBox();
  expect(shareBox!.y).toBeGreaterThan(textBox!.y + textBox!.height - 1);
  expect(shareBox!.height).toBeGreaterThanOrEqual(44);

  const text = page.getByRole("region", { name: "Epistle" }).locator(".scripture-text");
  const before = parseFloat(await text.evaluate((node) => getComputedStyle(node).fontSize));
  await page.getByRole("button", { name: "Larger text" }).click();
  await expect.poll(async () => parseFloat(await text.evaluate((node) => getComputedStyle(node).fontSize))).toBe(before + 1);
  await expect.poll(async () => parseFloat(await gospel.locator(".scripture-text").evaluate((node) => getComputedStyle(node).fontSize))).toBe(before + 1);
});

test("an earlier day keeps the way back to today", async ({ page }) => {
  await openReadings(page);
  await page.getByRole("button", { name: "Previous day" }).click();
  await expect(page.getByText("Thursday, December 17", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Back to today" }).click();
  await expect(page.getByText("Today, Friday, December 18")).toBeVisible();
});

test("without a name from the calendar the date heads the page", async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) => route.fulfill({ json: { ...DAY, titles: [], summary_title: "" } }));
  await page.clock.setFixedTime(new Date(2026, 11, 18, 9, 0));
  await page.goto("/read?read=daily");
  await expect(page.getByRole("article", { name: "Friday, December 18" })).toBeVisible();
});

for (const theme of ["iconostasis", "night-watch"]) {
  for (const width of [390, 1440]) {
    test(`readings page in ${theme} at ${width}px stays inside the screen`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
      await openReadings(page, theme);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(1);
      const dir = process.env.READINGS_SHOTS;
      await page.screenshot({ path: dir ? `${dir}/readings-${theme}-${width}.png` : testInfo.outputPath(`readings-${theme}-${width}.png`), fullPage: true, animations: "disabled" });
    });
  }
}
